import { AppSettings, BackupData, Goal, PointEntry } from '../types';
import { getTodayISTString, getDateForDayNumber } from './istDate';

const STORAGE_KEYS = {
  SETTINGS: 'scorer_121_settings_v1',
  ENTRIES: 'scorer_121_entries_v1',
  GOALS: 'scorer_121_goals_v1',
  LAST_BACKUP: 'scorer_121_last_backup'
};

const DB_NAME = 'Scorer121_DurableDB';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';

// Request persistent storage from browser so it is never purged after months
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
    try {
      const isPersisted = await navigator.storage.persist();
      console.log('Persistent storage granted:', isPersisted);
      return isPersisted;
    } catch (e) {
      console.warn('Persistent storage request error:', e);
      return false;
    }
  }
  return false;
}

// IndexedDB Helper for deep multi-month durability
function openIDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB not supported'));
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function syncToIndexedDB(key: string, data: unknown): Promise<void> {
  try {
    const db = await openIDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(data, key);
  } catch (err) {
    console.warn('IndexedDB sync failed:', err);
  }
}

export async function loadFromIndexedDB<T>(key: string): Promise<T | null> {
  try {
    const db = await openIDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

// Default initial settings
export function getDefaultSettings(): AppSettings {
  return {
    startDateIST: getTodayISTString(),
    totalDays: 121,
    dailyTargetDefault: 500,
    soundEnabled: true,
    theme: 'dark',
    pacingMode: 'all_time',
    customSimPace: 500
  };
}

// Load Settings
export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) return { ...getDefaultSettings(), ...JSON.parse(raw) };
  } catch (e) {
    console.error('Error loading settings:', e);
  }
  return getDefaultSettings();
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    syncToIndexedDB('settings', settings);
  } catch (e) {
    console.error('Error saving settings:', e);
  }
}

// Load Entries
export function loadEntries(): PointEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error loading entries:', e);
  }
  return [];
}

export function saveEntries(entries: PointEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
    syncToIndexedDB('entries', entries);
  } catch (e) {
    console.error('Error saving entries:', e);
  }
}

// Load Goals
export function loadGoals(): Goal[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GOALS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error loading goals:', e);
  }
  // Default starter goal matching user's exact example: 10 day 5,000 points!
  return [
    {
      id: 'default-goal-1',
      title: '10-Day Sprint (5K Target)',
      targetPoints: 5000,
      startDay: 1,
      endDay: 10,
      createdAt: Date.now(),
      color: '#6366f1',
      category: 'Milestone'
    }
  ];
}

export function saveGoals(goals: Goal[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
    syncToIndexedDB('goals', goals);
  } catch (e) {
    console.error('Error saving goals:', e);
  }
}

// Backup Export & Import
export function exportBackup(settings: AppSettings, entries: PointEntry[], goals: Goal[]): string {
  const backup: BackupData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    entries,
    goals
  };
  const jsonStr = JSON.stringify(backup, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `scorer121-backup-${getTodayISTString()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  localStorage.setItem(STORAGE_KEYS.LAST_BACKUP, new Date().toISOString());
  return jsonStr;
}

export function importBackup(jsonString: string): BackupData {
  const data = JSON.parse(jsonString) as BackupData;
  if (!data || !Array.isArray(data.entries) || !Array.isArray(data.goals)) {
    throw new Error('Invalid backup file format: missing entries or goals array.');
  }
  return data;
}

// Generate Realistic Demo Data (e.g. Days 1 to 10 logged with varying points)
export function generateDemoData(startDateIST: string): { entries: PointEntry[]; goals: Goal[] } {
  const categories = ['Milestone', 'Bonus'];
  const samplePointsByDay = [
    520, // Day 1
    480, // Day 2
    610, // Day 3
    550, // Day 4
    490, // Day 5
    700, // Day 6
    530, // Day 7
    580, // Day 8
    620, // Day 9
    510  // Day 10
  ];

  const entries: PointEntry[] = [];

  samplePointsByDay.forEach((dayTotal, index) => {
    const dayNum = index + 1;
    const dateIST = getDateForDayNumber(startDateIST, dayNum);

    // Split into 2-3 realistic entries
    const part1 = Math.round(dayTotal * 0.6);
    const part2 = dayTotal - part1;

    entries.push({
      id: `demo-${dayNum}-1`,
      dayNumber: dayNum,
      dateIST,
      points: part1,
      category: categories[dayNum % categories.length],
      note: `Day ${dayNum} Morning session`,
      timestamp: Date.now() - (10 - dayNum) * 86400000 + 1000 * 60 * 60 * 4
    });

    entries.push({
      id: `demo-${dayNum}-2`,
      dayNumber: dayNum,
      dateIST,
      points: part2,
      category: categories[(dayNum + 1) % categories.length],
      note: `Day ${dayNum} Evening wrap-up`,
      timestamp: Date.now() - (10 - dayNum) * 86400000 + 1000 * 60 * 60 * 12
    });
  });

  const goals: Goal[] = [
    {
      id: 'demo-goal-1',
      title: '10-Day Sprint (5K Target)',
      targetPoints: 5000,
      startDay: 1,
      endDay: 10,
      createdAt: Date.now() - 10 * 86400000,
      color: '#6366f1',
      category: 'Sprint'
    },
    {
      id: 'demo-goal-2',
      title: '30-Day Foundation (18K Target)',
      targetPoints: 18000,
      startDay: 1,
      endDay: 30,
      createdAt: Date.now() - 10 * 86400000,
      color: '#10b981',
      category: 'Foundation'
    },
    {
      id: 'demo-goal-3',
      title: '121-Day Grand Total (75K Goal)',
      targetPoints: 75000,
      startDay: 1,
      endDay: 121,
      createdAt: Date.now() - 10 * 86400000,
      color: '#f59e0b',
      category: 'Ultimate Challenge'
    }
  ];

  return { entries, goals };
}
