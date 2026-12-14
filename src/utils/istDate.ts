/**
 * Indian Standard Time (IST) Date Utilities
 * Offset: UTC+05:30
 * Day boundary: 12:00 AM (Midnight) IST
 */

const IST_TIMEZONE = 'Asia/Kolkata';

/**
 * Returns the current date formatted as YYYY-MM-DD in Asia/Kolkata
 */
export function getTodayISTString(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  return formatter.format(new Date());
}

/**
 * Returns formatted time string in IST: "10:45:20 PM"
 */
export function getCurrentISTTimeString(): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }).format(new Date());
}

/**
 * Returns milliseconds and formatted string until next 12:00:00 AM IST
 */
export function getTimeUntilNextISTMidnight(): {
  msRemaining: number;
  formatted: string;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const now = new Date();
  
  // Format current parts in IST
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIMEZONE,
    hour12: false,
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric'
  }).formatToParts(now);

  let curHours = 0;
  let curMinutes = 0;
  let curSeconds = 0;

  for (const part of parts) {
    if (part.type === 'hour') curHours = parseInt(part.value, 10);
    if (part.type === 'minute') curMinutes = parseInt(part.value, 10);
    if (part.type === 'second') curSeconds = parseInt(part.value, 10);
  }

  // Seconds elapsed today in IST
  const secondsElapsed = curHours * 3600 + curMinutes * 60 + curSeconds;
  const totalSecondsInDay = 86400;
  const secondsRemaining = Math.max(0, totalSecondsInDay - secondsElapsed);

  const hours = Math.floor(secondsRemaining / 3600);
  const minutes = Math.floor((secondsRemaining % 3600) / 60);
  const seconds = secondsRemaining % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');
  const formatted = `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;

  return {
    msRemaining: secondsRemaining * 1000,
    formatted,
    hours,
    minutes,
    seconds
  };
}

/**
 * Convert YYYY-MM-DD to friendly string: "Sat, Nov 22"
 */
export function formatFriendlyDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(d);
}

/**
 * Convert YYYY-MM-DD to compact date string: "Nov 22"
 */
export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric'
  }).format(d);
}

/**
 * Calculate challenge day (1-indexed) based on startDateIST and targetDateIST.
 * Clamped between 1 and 121 (or totalDays).
 */
export function calculateChallengeDay(
  startDateIST: string,
  targetDateIST: string = getTodayISTString()
): number {
  const parseISTToUTCStamp = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };

  const startMs = parseISTToUTCStamp(startDateIST);
  const targetMs = parseISTToUTCStamp(targetDateIST);

  const diffDays = Math.round((targetMs - startMs) / (1000 * 60 * 60 * 24));
  return diffDays + 1; // Day 1 is startDateIST itself
}

/**
 * Given startDateIST and dayNumber (1..121), return YYYY-MM-DD in IST
 */
export function getDateForDayNumber(startDateIST: string, dayNumber: number): string {
  const [y, m, d] = startDateIST.split('-').map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d));
  dateObj.setUTCDate(dateObj.getUTCDate() + (dayNumber - 1));

  const year = dateObj.getUTCFullYear();
  const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
