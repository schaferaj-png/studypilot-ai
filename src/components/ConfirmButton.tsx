// ConfirmButton.tsx — a button you have to click twice, for things like Delete.
// The first click changes the label to ask "are you sure?".
import { useState, type ReactNode } from 'react';

export function ConfirmButton({ onConfirm, children, confirmText = 'Click again to delete', className = 'btn sm danger' }: {
  onConfirm: () => void; children: ReactNode; confirmText?: string; className?: string;
}) {
  const [asking, setAsking] = useState(false);
  return (
    <button type="button" className={`${className} ${asking ? 'asking' : ''}`}
      onClick={() => { if (asking) { setAsking(false); onConfirm(); } else setAsking(true); }}
      onBlur={() => setAsking(false)}>
      {asking ? confirmText : children}
    </button>
  );
}
