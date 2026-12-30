import type { MeditationEntry } from '../types/meditation';

/**
 * Returns a valid 2027-MM-DD key matching the current month & day.
 * If the system date is Feb 29 (leap year), maps safely to Feb 28, 2027.
 */
export function getToday2027Key(now: Date = new Date()): string {
  const month = now.getMonth() + 1;
  let day = now.getDate();
  if (month === 2 && day > 28) {
    day = 28;
  }
  return `2027-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getRealTodayKey(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`;
}

export function getDefaultFeaturedDate(now: Date = new Date()): string {
  // If we're before 2027 (e.g., previewing late Dec 2026), spotlight April 1 (Psalms 32–35)
  // or Jan 1 (Day 1 of 2027). Actually Jan 1, 2027 makes the 365-day journey crystal clear on first launch!
  if (now.getFullYear() < 2027) {
    return '2027-01-01';
  }
  return getToday2027Key(now);
}

/**
 * Returns a window of entries around a given date (e.g. 7 days starting near the selected day).
 */
export function getWeekWindow(
  entries: MeditationEntry[],
  focusDate: string,
  size = 7,
): MeditationEntry[] {
  const idx = entries.findIndex((e) => e.date === focusDate);
  if (idx === -1) return entries.slice(0, size);
  const start = Math.max(0, Math.min(entries.length - size, idx));
  return entries.slice(start, start + size);
}

/**
 * Returns the consecutive reading streak based on YYYY-MM-DD keys in 2027.
 */
export function calculateLongestStreak(readDates: string[]): number {
  if (readDates.length === 0) return 0;
  const sorted = [...new Set(readDates)].sort();
  let longest = 1;
  let current = 1;

  for (let i = 1; i < sorted.length; i++) {
    const prev = Date.parse(`${sorted[i - 1]}T00:00:00Z`);
    const next = Date.parse(`${sorted[i]}T00:00:00Z`);
    const diffDays = Math.round((next - prev) / 86_400_000);
    if (diffDays === 1) {
      current++;
      if (current > longest) longest = current;
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return longest;
}

export function getMonthLeadingEmptyDays(month: number, year = 2027): number {
  // Monday-first French calendar (0 = lundi, 6 = dimanche)
  const jsDay = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return (jsDay + 6) % 7;
}

export function filterMeditations(
  entries: MeditationEntry[],
  opts: {
    query?: string;
    section?: string;
    theme?: string;
    onlyRead?: boolean;
    onlySaved?: boolean;
    readDates?: Set<string>;
    savedDates?: Set<string>;
  },
): MeditationEntry[] {
  const q = (opts.query ?? '').trim().toLowerCase();
  return entries.filter((item) => {
    if (opts.section && opts.section !== 'all' && item.section !== opts.section) {
      return false;
    }
    if (opts.theme && opts.theme !== 'all' && item.theme !== opts.theme) {
      return false;
    }
    if (opts.onlyRead && opts.readDates && !opts.readDates.has(item.date)) {
      return false;
    }
    if (opts.onlySaved && opts.savedDates && !opts.savedDates.has(item.date)) {
      return false;
    }
    if (q) {
      const hay = `${item.title} ${item.reference} ${item.book} ${item.themeLabel} ${item.sectionLabel} ${item.verse} ${item.displayDate}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });
}

export function parseTimeHHMM(value: string): { hour: number; minute: number } {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  if (!match) {
    return { hour: 7, minute: 0 };
  }
  return { hour: Number(match[1]), minute: Number(match[2]) };
}
