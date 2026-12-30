import type { MeditationEntry } from '../types/meditation';
import { parseTimeHHMM } from './dateUtils';

export type BrowserNotificationPermission = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermission(): BrowserNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function showMeditationNotification(
  entry: MeditationEntry,
  options?: { titlePrefix?: string },
): Promise<boolean> {
  if (getNotificationPermission() !== 'granted') {
    return false;
  }
  const title = options?.titlePrefix
    ? `${options.titlePrefix} · ${entry.reference}`
    : `MÉDITONS ENSEMBLE · ${entry.reference}`;
  const body = `« ${entry.verse.slice(0, 140)}${entry.verse.length > 140 ? '…' : ''} »`;
  const notifOptions: NotificationOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: `meditation-${entry.date}`,
    lang: 'fr',
    data: { date: entry.date, url: `/?date=${entry.date}` },
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, notifOptions);
        return true;
      }
    }
    new Notification(title, notifOptions);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generates a real RFC 5545 recurring daily iCalendar (.ics) file for all 365 days of 2027
 * so users get reliable native OS alarms at 07:00 AM even when the web app is fully closed.
 */
export function buildDailyReminderICS(timeHHMM = '07:00', appUrl = 'https://meditons-ensemble.app'): string {
  const { hour, minute } = parseTimeHHMM(timeHHMM);
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  const endHour = String((hour + (minute >= 45 ? 1 : 0)) % 24).padStart(2, '0');
  const endMin = String((minute + 15) % 60).padStart(2, '0');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MEDITONS ENSEMBLE//Rappel Biblique 2027//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:meditons-ensemble-2027-daily@meditons-ensemble.app',
    `DTSTAMP:20270101T${hh}${mm}00`,
    `DTSTART:20270101T${hh}${mm}00`,
    `DTEND:20270101T${endHour}${endMin}00`,
    'RRULE:FREQ=DAILY;COUNT=365',
    'SUMMARY:MÉDITONS ENSEMBLE — Méditation biblique du jour',
    `DESCRIPTION:Ouvrez votre méditation quotidienne 2027 (Psaumes, Épîtres de Paul, Proverbes et Évangiles) : ${appUrl}`,
    `URL:${appUrl}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Votre méditation biblique du matin vous attend — MÉDITONS ENSEMBLE',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadReminderICS(timeHHMM = '07:00'): void {
  const url = typeof window !== 'undefined' ? window.location.origin : 'https://meditons-ensemble.app';
  const ics = buildDailyReminderICS(timeHHMM, url);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `meditons-ensemble-2027-${timeHHMM.replace(':', 'h')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(link.href), 1500);
}

/**
 * Checks if current local clock matches or has just passed the chosen morning reminder time
 * without having already notified today.
 */
export function shouldTriggerMorningNotification(
  now: Date,
  targetTimeHHMM: string,
  lastNotifiedDate: string | null,
  todayRealKey: string,
): boolean {
  if (lastNotifiedDate === todayRealKey) return false;
  const { hour, minute } = parseTimeHHMM(targetTimeHHMM);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = hour * 60 + minute;
  // Trigger if within the scheduled minute or up to 2 hours later if app was opened in the morning
  return nowMinutes >= targetMinutes && nowMinutes < targetMinutes + 120;
}
