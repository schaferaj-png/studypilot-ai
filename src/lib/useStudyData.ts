// useStudyData.ts — the one place that holds and changes a student's data.
//
// How saving works:
//   1. When you log in, everything is loaded from Supabase.
//   2. When you change something, the screen updates instantly.
//   3. In the background, only the changes are sent to Supabase.
//      If that fails (for example, no internet), the status says so and
//      the next change (or the Retry button) sends everything still unsaved.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppData } from '../types';
import { supabase } from './supabase';
import { emptyData, loadAll, saveChanges } from './db';

export type SaveStatus = 'loading' | 'saved' | 'saving' | 'error' | 'load-error';

export function useStudyData(userId: string) {
  const [data, setData] = useState<AppData>(emptyData);
  const [status, setStatus] = useState<SaveStatus>('loading');
  const synced = useRef<AppData>(emptyData());       // what the database has
  const latest = useRef<AppData>(emptyData());       // what the screen shows
  const queue = useRef<Promise<void>>(Promise.resolve());

  const load = useCallback(async () => {
    if (!supabase) return;
    setStatus('loading');
    try {
      const d = await loadAll(supabase);
      synced.current = d; latest.current = d;
      setData(d); setStatus('saved');
    } catch {
      setStatus('load-error');
    }
  }, []);

  useEffect(() => { load(); }, [load, userId]);

  /** Sends whatever is not saved yet. Runs one save at a time, in order. */
  const flush = useCallback(() => {
    queue.current = queue.current.then(async () => {
      const target = latest.current;
      if (target === synced.current || !supabase) return;
      setStatus('saving');
      try {
        await saveChanges(supabase, synced.current, target);
        synced.current = target;
        if (latest.current === target) setStatus('saved');
      } catch {
        setStatus('error');
      }
    });
  }, []);

  /** Change the data: the screen updates now, the database right after. */
  const update = useCallback((change: (d: AppData) => AppData) => {
    const next = change(latest.current);
    latest.current = next;
    setData(next);
    flush();
  }, [flush]);

  return { data, update, status, retry: flush, reload: load };
}

export type StudyStore = ReturnType<typeof useStudyData>;
