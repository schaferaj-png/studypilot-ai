// storage.ts — saves and loads your data with the browser's localStorage.
// localStorage keeps text in this browser on this device. It is not shared
// with your other devices, and clearing your browser data erases it.
// Each logged-in student gets their own key, so two accounts on the same
// computer never see each other's data. (Stage C moves this to Supabase.)
import type { AppData } from '../types';

const keyFor = (userId: string) => `studypilot:data:v1:${userId}`;

export type SaveStatus = 'saved' | 'unavailable' | 'error';

export function loadData(userId: string): AppData | null {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    if (!raw) return null;
    const data = JSON.parse(raw) as AppData;
    return data && data.version === 1 ? data : null;
  } catch {
    return null; // storage blocked or data unreadable: start from sample data
  }
}

export function saveData(userId: string, data: AppData): SaveStatus {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(data));
    return 'saved';
  } catch (e) {
    return e instanceof DOMException && e.name === 'QuotaExceededError' ? 'error' : 'unavailable';
  }
}
