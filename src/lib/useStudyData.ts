// useStudyData.ts — the one place that holds and changes your data.
// Every screen gets the data from here, and every change is saved
// to localStorage automatically.
import { useEffect, useState } from 'react';
import type { AppData } from '../types';
import { createSampleData } from '../data/sampleData';
import { loadData, saveData, type SaveStatus } from './storage';

export function useStudyData(userId: string) {
  // Load saved data once; if there is none yet, start with the sample data.
  const [data, setData] = useState<AppData>(() => loadData(userId) ?? createSampleData());
  const [status, setStatus] = useState<SaveStatus>('saved');

  // Whenever the data changes, save it.
  useEffect(() => {
    setStatus(saveData(userId, data));
  }, [userId, data]);

  /** Change the data. Any change means it is no longer just sample data. */
  const update = (change: (d: AppData) => AppData) =>
    setData((d) => ({ ...change(d), isSample: false }));

  const resetToSample = () => setData(createSampleData());

  return { data, update, resetToSample, status };
}

export type StudyStore = ReturnType<typeof useStudyData>;
