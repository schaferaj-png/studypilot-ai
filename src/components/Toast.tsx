// Toast.tsx — the small message that pops up at the bottom, with an optional Undo button.
import { useRef, useState } from 'react';

export interface ToastApi { notify: (message: string, undo?: () => void) => void }

export function useToast() {
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);
  const timer = useRef<number>(undefined);

  const notify: ToastApi['notify'] = (message, undo) => {
    setToast({ message, undo });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 5000);
  };

  const view = (
    <div className={`toast ${toast ? 'show' : ''}`} role="status">
      <span>{toast?.message}</span>
      {toast?.undo && <button onClick={() => { toast.undo?.(); setToast(null); }}>Undo</button>}
    </div>
  );

  return { notify, view };
}
