// Verbatim validation constraints synced with firebase-blueprint.json and firestore.rules

export const BLUEPRINT_LIMITS = {
  titleMax: 140,
  referenceMax: 120,
  verseMax: 1800,
  reflectionMax: 4000,
  prayerMax: 1500,
  internalNoteMax: 2000,
  announcementTitleMax: 140,
  announcementBodyMax: 600,
  adminNoteTitleMax: 140,
  adminNoteContentMax: 2000,
  userNoteMax: 4000,
  displayNameMax: 120,
  dateListMax: 365,
  eventIdMax: 256,
} as const;

export const DATE_2027_REGEX = /^2027-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
export const OPTIONAL_DATE_2027_REGEX = /^(|2027-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01]))$/;
export const TIME_HHMM_REGEX = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
export const ADMIN_EMAIL = 'dalougouboris650@gmail.com';

export function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function normalizeReminderTime(value: string): string {
  return TIME_HHMM_REGEX.test(value) ? value : '07:00';
}

export function isValidDate2027(value: string): boolean {
  return DATE_2027_REGEX.test(value);
}

export function sanitizeDateList(dates: string[]): string[] {
  const unique = Array.from(new Set(dates.filter((d) => isValidDate2027(d))));
  return unique.slice(0, BLUEPRINT_LIMITS.dateListMax);
}
