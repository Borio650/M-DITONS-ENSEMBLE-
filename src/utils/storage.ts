import type { NotificationSettings, UserState } from '../types/meditation';

const STORAGE_KEY = 'meditons-ensemble-2027-v1';

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: false,
  time: '07:00',
  lastNotifiedDate: null,
};

export const DEFAULT_USER_STATE: UserState = {
  readDates: [],
  savedDates: [],
  notes: {},
  notifications: DEFAULT_NOTIFICATION_SETTINGS,
};

export function loadUserState(): UserState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_USER_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_USER_STATE;
    const parsed = JSON.parse(raw) as Partial<UserState>;
    return {
      readDates: Array.isArray(parsed.readDates) ? parsed.readDates : [],
      savedDates: Array.isArray(parsed.savedDates) ? parsed.savedDates : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      notifications: {
        enabled: Boolean(parsed.notifications?.enabled),
        time:
          typeof parsed.notifications?.time === 'string' && parsed.notifications.time.includes(':')
            ? parsed.notifications.time
            : '07:00',
        lastNotifiedDate: parsed.notifications?.lastNotifiedDate ?? null,
      },
    };
  } catch {
    return DEFAULT_USER_STATE;
  }
}

export function saveUserState(state: UserState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}
