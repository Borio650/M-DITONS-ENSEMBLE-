import type { MeditationEntry } from '../types/meditation';
import { normalizeReminderTime } from '../lib/validation';

const CALENDAR_EVENTS_ENDPOINT =
  'https://www.googleapis.com/calendar/v3/calendars/primary/events';

export class CalendarAuthError extends Error {
  constructor(message = 'Session Google Agenda expirée. Reconnectez-vous avec Google.') {
    super(message);
    this.name = 'CalendarAuthError';
  }
}

export interface CreatedCalendarEvent {
  id: string;
  htmlLink?: string;
  summary: string;
}

function getLocalTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris';
  } catch {
    return 'Europe/Paris';
  }
}

function addMinutes(timeHHMM: string, mins: number): { time: string; dayOffset: number } {
  const [hStr, mStr] = normalizeReminderTime(timeHHMM).split(':');
  const total = Number(hStr) * 60 + Number(mStr) + mins;
  const dayOffset = Math.floor(total / 1440);
  const wrapped = ((total % 1440) + 1440) % 1440;
  const h = String(Math.floor(wrapped / 60)).padStart(2, '0');
  const m = String(wrapped % 60).padStart(2, '0');
  return { time: `${h}:${m}`, dayOffset };
}

function addDaysToISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

async function calendarRequest<T>(
  url: string,
  accessToken: string,
  init: RequestInit,
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

  if (res.status === 401 || res.status === 403) {
    throw new CalendarAuthError(
      res.status === 401
        ? 'Votre session Google Agenda a expiré. Cliquez sur « Reconnecter Google Agenda ».'
        : 'Autorisation Google Agenda manquante. Reconnectez-vous en acceptant l’accès à Google Agenda.',
    );
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Erreur Google Agenda (${res.status}) : ${errText.slice(0, 180)}`);
  }

  if (res.status === 204) {
    return {} as T;
  }
  return (await res.json()) as T;
}

export function buildSingleVerseEventBody(
  entry: MeditationEntry,
  timeHHMM: string,
  appUrl?: string,
) {
  const tz = getLocalTimeZone();
  const safeTime = normalizeReminderTime(timeHHMM);
  const end = addMinutes(safeTime, 15);
  const endDate = end.dayOffset > 0 ? addDaysToISO(entry.date, end.dayOffset) : entry.date;
  const linkLine = appUrl ? `\n\nOuvrir la méditation : ${appUrl}/?date=${entry.date}` : '';

  const sections = [`« ${entry.verse} »`];
  if (entry.prayer.trim()) sections.push(`Prière :\n${entry.prayer}`);
  if (entry.reflection.trim()) sections.push(`Exhortation :\n${entry.reflection}`);

  return {
    summary: `MÉDITONS ENSEMBLE · ${entry.reference} — ${entry.title}`,
    description: `${sections.join('\n\n')}${linkLine}`,
    start: {
      dateTime: `${entry.date}T${safeTime}:00`,
      timeZone: tz,
    },
    end: {
      dateTime: `${endDate}T${end.time}:00`,
      timeZone: tz,
    },
    reminders: {
      useDefault: false,
      overrides: [{ method: 'popup', minutes: 0 }],
    },
    colorId: '2',
  };
}

export function buildDailySeriesEventBody(
  startDateISO: string,
  timeHHMM: string,
  appUrl?: string,
) {
  const tz = getLocalTimeZone();
  const safeTime = normalizeReminderTime(timeHHMM);
  const end = addMinutes(safeTime, 15);
  const endDate = end.dayOffset > 0 ? addDaysToISO(startDateISO, end.dayOffset) : startDateISO;
  const linkLine = appUrl ? `\n\nOuvrir l’application : ${appUrl}` : '';

  return {
    summary: 'MÉDITONS ENSEMBLE — Verset biblique du jour',
    description:
      'Votre rendez-vous quotidien 2027 :\n• 1er janv. – 30 avr. : Psaumes 32 à 150 (1 ou plusieurs versets choisis par jour)\n• Mai–septembre : Épîtres de Paul\n• Octobre : Livre des Proverbes (1 verset/jour)\n• Novembre–décembre : Vie, miracles et naissance de Jésus' +
      linkLine,
    start: {
      dateTime: `${startDateISO}T${safeTime}:00`,
      timeZone: tz,
    },
    end: {
      dateTime: `${endDate}T${end.time}:00`,
      timeZone: tz,
    },
    recurrence: ['RRULE:FREQ=DAILY;COUNT=365'],
    reminders: {
      useDefault: false,
      overrides: [{ method: 'popup', minutes: 0 }],
    },
    colorId: '10',
  };
}

export async function createSingleVerseEvent(
  accessToken: string,
  entry: MeditationEntry,
  timeHHMM: string,
  appUrl?: string,
): Promise<CreatedCalendarEvent> {
  const body = buildSingleVerseEventBody(entry, timeHHMM, appUrl);
  return calendarRequest<CreatedCalendarEvent>(CALENDAR_EVENTS_ENDPOINT, accessToken, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function createDailyRecurringSeries(
  accessToken: string,
  startDateISO: string,
  timeHHMM: string,
  appUrl?: string,
): Promise<CreatedCalendarEvent> {
  const body = buildDailySeriesEventBody(startDateISO, timeHHMM, appUrl);
  return calendarRequest<CreatedCalendarEvent>(CALENDAR_EVENTS_ENDPOINT, accessToken, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function deleteCalendarEvent(
  accessToken: string,
  eventId: string,
): Promise<void> {
  await calendarRequest<Record<string, never>>(
    `${CALENDAR_EVENTS_ENDPOINT}/${encodeURIComponent(eventId)}`,
    accessToken,
    { method: 'DELETE' },
  );
}

export async function pushMultipleVerseEvents(
  accessToken: string,
  entries: MeditationEntry[],
  timeHHMM: string,
  appUrl?: string,
  onProgress?: (done: number, total: number) => void,
): Promise<CreatedCalendarEvent[]> {
  const results: CreatedCalendarEvent[] = [];
  for (let i = 0; i < entries.length; i++) {
    const created = await createSingleVerseEvent(accessToken, entries[i], timeHHMM, appUrl);
    results.push(created);
    onProgress?.(i + 1, entries.length);
  }
  return results;
}
