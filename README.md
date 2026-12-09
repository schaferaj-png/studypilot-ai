# Cramm

(Formerly StudyPilot AI.)

A study assistant website for high school and college students.
Built with React, TypeScript, Vite and Tailwind CSS. Deployed on Vercel.

## Stages
- [x] Stage 1: dashboard and navigation, sample data
- [x] Stage A: standalone website: real page addresses, Tailwind, landing page, Vercel settings
- [x] Stage B: student sign-up, login, logout and password reset (Supabase)
- [x] Stage C: each student's data saved privately in Supabase
- [x] Stage D: subjects and assignments (create, edit, delete)
- [x] Stage E: flashcard decks and study mode
- [x] Stage F: quizzes and scores
- [x] Stage G: study planner
- [x] Notes to flashcards (rule-based, no AI)
- [x] Upgrade: focus timer, weekly goal ring, settings page, getting-started checklist,
      installable on phones (home-screen app), faster loading, crash protection, link previews
- [x] Upgrade: search everything (Ctrl+K or /), dark mode switch, Progress page (study calendar,
      streaks, quiz trend), pricing section and Cramm Pro waitlist (no payments are taken)

Study data is saved in Supabase. Row Level Security makes sure each student can only read and change their own rows.

## Database setup
Run `supabase/001_study_data.sql` once in Supabase → SQL Editor. It creates the tables and the privacy rules, and is safe to run again.

Optional: run `supabase/002_account_deletion.sql` too. It lets a student delete their own account
from Settings (it can only ever delete the account that is logged in). Without it, the
Delete my account button explains that it is not switched on yet.

## Cramm Pro payments (Stripe)
Pro is sold through a Stripe Payment Link. Cramm never sees card details.
1. Run `supabase/003_subscriptions.sql` (creates the read-only `subscriptions` table).
2. Deploy `supabase/functions/stripe-webhook/index.ts` as an Edge Function named `stripe-webhook`,
   with JWT verification turned off. Add the secret `STRIPE_WEBHOOK_SECRET` (Stripe's `whsec_…` signing secret).
3. In Stripe, add a webhook endpoint `https://<project>.supabase.co/functions/v1/stripe-webhook` for
   `checkout.session.completed`, `customer.subscription.updated` and `customer.subscription.deleted`.
4. Set `VITE_STRIPE_PAYMENT_LINK`, `VITE_STRIPE_PORTAL_URL` and `VITE_PRO_PRICE` in Vercel (public values) and redeploy.
   Without them, the Pro page shows a waitlist instead.
Pro features today: smart review (`/app/review`, spaced repetition across all decks), printable flashcards (`/app/flashcards/:id/print`) and extra accent colors.

## Smart review setup
Run `supabase/004_smart_review.sql` once. It adds `box` and `due_on` to `flashcards` so each card
remembers when it should come back. Until it runs, the app notices the columns are missing and simply
doesn't save the schedule (everything else keeps working).

## Free tools (for search traffic)
`/tools`, `/tools/final-grade-calculator` and `/tools/gpa-calculator` work without an account and end
with a sign-up box. `public/sitemap.xml` and `public/robots.txt` list them for search engines. If the
live address isn't `https://cramm-study.vercel.app`, change it in both files.
Stripe secret keys and the webhook secret must never go in a `VITE_` variable or in git.

## Settings (Supabase keys)
The app reads two settings. They are safe to use in a browser, but they are kept
out of the code so each copy of the site can point at its own Supabase project.

| Name | Where to find it in Supabase |
| --- | --- |
| `VITE_SUPABASE_URL` | Project Settings → Data API → Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Project Settings → API Keys → publishable (or "anon public") key |

- **On your computer:** copy `.env.example` to `.env.local` and fill them in. `.env.local` is never uploaded to GitHub.
- **On Vercel:** Project → Settings → Environment Variables. Add both, then redeploy.
- Never use the `secret` / `service_role` key in this project.

In Supabase, under Authentication → URL Configuration, set **Site URL** to your live address
(e.g. `https://cramm-study.vercel.app`) and add `http://localhost:5173/**` and
`https://cramm-study.vercel.app/**` to **Redirect URLs**, so email links come back to the site.

## Run it on your own computer
1. Install Node.js from nodejs.org (the LTS version).
2. Open a terminal in this folder and run `npm install` (only needed once). Create `.env.local` as described above.
3. Run `npm run dev` and open the address it prints (usually http://localhost:5173).
4. `npm run build` checks the TypeScript and creates the finished website in `dist/`.

## Pages
- `/` landing page
- `/signup`, `/login`, `/forgot-password`, `/reset-password` accounts
- `/app` dashboard
- `/app/subjects`, `/app/subjects/:id`
- `/app/flashcards`, `/app/flashcards/:id`, `/app/flashcards/:id/study`
- `/app/quizzes`, `/app/quizzes/:deckId`
- `/app/planner`
- `/app/focus` focus timer (`?task=<id>` starts from a planner block)
- `/app/progress` study calendar, streaks, time per subject, quiz scores
- `/tools`, `/tools/final-grade-calculator`, `/tools/gpa-calculator` free public calculators
- `/app/review` smart review of due cards (Pro)
- `/app/pro` Free vs Pro plans and the Pro waitlist (saved as `pro_waitlist` on the account)
- `/app/settings` name, weekly goal, password, download or delete data

## Where things live
- `src/App.tsx`: which screen shows for which address
- `src/pages/`: one file per screen (`Landing.tsx`, `AppLayout.tsx`, `Dashboard.tsx`, …)
- `src/components/`: navigation, cards, dashboard pieces
- `src/lib/auth.tsx`, `src/lib/supabase.ts`: accounts and the Supabase connection
- `src/components/RequireAuth.tsx`: sends logged-out visitors to the login page
- `src/lib/db.ts`: reads and writes the database tables
- `src/lib/`: old browser data import (`storage.ts`), the data hook (`useStudyData.ts`), page list (`pages.ts`), date helpers
- `src/data/sampleData.ts`: example courses, assignments, cards and schedule
- `src/types.ts`: the shape of all data
- `src/styles.css`: Tailwind plus the original app design
- `src/lib/focus.tsx`: the focus timer (keeps running across pages and reloads, logs the session when it ends)
- `public/manifest.webmanifest` and the icons: let phones add Cramm to the home screen
- `vercel.json`: tells Vercel to send every address to the app, so links like /app/quizzes work
