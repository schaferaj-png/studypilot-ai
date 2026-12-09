// ui.tsx — small building blocks used on many screens.
import type { ReactNode } from 'react';
import type { Subject } from '../types';

export function Card({ title, action, children, className = '' }: {
  title?: string; action?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <div className="card-head">{title && <h2>{title}</h2>}{action}</div>
      )}
      {children}
    </section>
  );
}

export function SubjectDot({ subject }: { subject?: Subject }) {
  return <span className="dot" style={{ background: subject?.color ?? '#9aa8bd' }} />;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div className="head">
      <div><h1>{title}</h1>{subtitle && <p className="sub">{subtitle}</p>}</div>
      {action}
    </div>
  );
}
