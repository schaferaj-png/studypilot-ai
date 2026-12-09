// storage.ts — saves and loads your data with the browser's localStorage.
// localStorage keeps text in this browser on this device. It is not shared
// with your other devices, and clearing your browser data erases it.
import type { AppData } from '../types';

const KEY = 'studypilot:data:v1';

export type SaveStatus = 'saved' | 'unavailable' | 'error';

export function loadData(): AppData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as AppData;
    return data && data.version === 1 ? data : null;
  } catch {
    return null; // storage blocked or data unreadable: start from sample data
  }
}

export function saveData(data: AppData): SaveStatus {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return 'saved';
  } catch (e) {
    return e instanceof DOMException && e.name === 'QuotaExceededError' ? 'error' : 'unavailable';
  }
}
