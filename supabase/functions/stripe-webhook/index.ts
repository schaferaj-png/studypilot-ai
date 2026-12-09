// Cramm · stripe-webhook Edge Function
// ------------------------------------------------------------------
// Stripe calls this address whenever something happens to a payment.
// It:
//   1. checks the message really came from Stripe (signature check), and
//   2. saves the student's Pro status in the "subscriptions" table.
//
// Deploy: Supabase → Edge Functions → Deploy a new function → Via Editor,
// name it exactly  stripe-webhook , paste this whole file, Deploy.
// Then turn OFF "Verify JWT" for this function (Stripe can't log in;
// the signature check below is what keeps it secure).
//
// It needs ONE secret, added in Supabase → Edge Functions → Secrets:
//   STRIPE_WEBHOOK_SECRET  = the "Signing secret" (whsec_…) from Stripe
// SUPABASE_URL and the secret database key are provided by Supabase
// automatically. No Stripe API key is needed.
// ------------------------------------------------------------------

const enc = new TextEncoder();

/** Checks the Stripe-Signature header (HMAC-SHA256), as Stripe documents. */
async function verify(body: string, header: string | null, secret: string): Promise<boolean> {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=') as [string, string]).filter((p) => p.length === 2));
  const t = parts.t;
  const v1s = header.split(',').filter((p) => p.startsWith('v1=')).map((p) => p.slice(3));
  if (!t || !v1s.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false; // older than 5 minutes: refuse
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`${t}.${body}`)));
  const expected = Array.from(sig, (b) => b.toString(16).padStart(2, '0')).join('');
  // Compare without leaking timing information.
  return v1s.some((v) => v.length === expected.length && [...v].reduce((d, c, i) => d | (c.charCodeAt(0) ^ expected.charCodeAt(i)), 0) === 0);
}

function serverKey(): string {
  // Newer projects get "secret keys"; older ones the legacy service_role key.
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
    const k = keys.default ?? Object.values(keys)[0];
    if (k) return String(k);
  } catch { /* fall back below */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

/** Writes to the subscriptions table with the server-only key. */
async function db(method: string, query: string, row: Record<string, unknown>) {
  const key = serverKey();
  const headers: Record<string, string> = { apikey: key, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`; // legacy service_role keys are JWTs
  const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/subscriptions${query}`, { method, headers, body: JSON.stringify(row) });
  if (!res.ok) throw new Error(`Database said ${res.status}: ${await res.text()}`);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  if (!secret) return new Response('STRIPE_WEBHOOK_SECRET is not set', { status: 500 });

  const body = await req.text(); // must be the raw text for the signature check
  if (!(await verify(body, req.headers.get('Stripe-Signature'), secret))) {
    return new Response('Bad signature', { status: 400 });
  }

  const event = JSON.parse(body);
  const obj = event.data?.object ?? {};
  const now = new Date().toISOString();
  try {
    if (event.type === 'checkout.session.completed') {
      // client_reference_id is the student's Cramm user id, added to the payment link by the app.
      const userId = obj.client_reference_id;
      if (!userId || !UUID.test(userId)) return Response.json({ ignored: 'no Cramm user id on this payment' });
      if (obj.mode !== 'subscription' || !obj.subscription) return Response.json({ ignored: 'not a subscription' });
      await db('POST', '?on_conflict=user_id', {
        user_id: userId, stripe_customer_id: obj.customer, stripe_subscription_id: obj.subscription,
        status: obj.payment_status === 'paid' || obj.payment_status === 'no_payment_required' ? 'active' : 'incomplete', updated_at: now,
      });
    } else if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted' || event.type === 'customer.subscription.created') {
      // Renewals, failed payments and cancellations all arrive here.
      const status = event.type === 'customer.subscription.deleted' ? 'canceled' : String(obj.status);
      await db('PATCH', `?stripe_subscription_id=eq.${encodeURIComponent(obj.id)}`, { status, updated_at: now });
    }
  } catch (e) {
    console.error(e);
    return new Response('Could not save', { status: 500 }); // Stripe will retry later
  }
  return Response.json({ received: true });
});
