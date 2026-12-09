// ProGate.tsx — shown instead of a Pro feature when you don't have Pro.
import { Link } from 'react-router';
import { Card } from '../ui';

export function ProGate({ feature, children }: { feature: string; children?: React.ReactNode }) {
  return (
    <Card className="pro-gate">
      <p><span className="pro-badge">✦ Pro</span></p>
      <h2>{feature} is part of Cramm Pro</h2>
      {children}
      <p className="muted">Everything else in Cramm stays free.</p>
      <Link to="/app/pro" className="btn primary">See Cramm Pro</Link>
    </Card>
  );
}
