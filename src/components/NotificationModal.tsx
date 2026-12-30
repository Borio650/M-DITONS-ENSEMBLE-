import { Bell, CalendarCheck, CalendarPlus, Send, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import type {
  CalendarSyncState,
  MeditationEntry,
  NotificationSettings,
} from '../types/meditation';
import {
  CalendarAuthError,
  createDailyRecurringSeries,
  createSingleVerseEvent,
  deleteCalendarEvent,
} from '../utils/googleCalendar';
import {
  type BrowserNotificationPermission,
  downloadReminderICS,
  requestNotificationPermission,
  showMeditationNotification,
} from '../utils/notifications';
import { GoogleSignInButton } from './AuthModal';
import { ConfirmDialog } from './ConfirmDialog';
import { PWAInstallButton } from './PWAInstallButton';

interface NotificationModalProps {
  settings: NotificationSettings;
  permission: BrowserNotificationPermission;
  featuredEntry: MeditationEntry;
  user: User | null;
  accessToken: string | null;
  calendarSync: CalendarSyncState | null;
  onUpdateSettings: (next: NotificationSettings) => void;
  onPermissionChange: (perm: BrowserNotificationPermission) => void;
  onRequestGoogleAuth: (forceConsent?: boolean) => Promise<string | null>;
  onCalendarSyncUpdate: (next: {
    recurringEventId?: string;
    reminderTime: string;
    pushedIncrement?: number;
  }) => Promise<void>;
  onClose: () => void;
}

export function NotificationModal({
  settings,
  permission,
  featuredEntry,
  user,
  accessToken,
  calendarSync,
  onUpdateSettings,
  onPermissionChange,
  onRequestGoogleAuth,
  onCalendarSyncUpdate,
  onClose,
}: NotificationModalProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    action: () => Promise<void>;
  } | null>(null);

  const displayTime = (() => {
    const [rawH, rawM] = settings.time.split(':');
    const h = Number(rawH);
    return `${Number.isFinite(h) ? h : rawH}h${rawM ?? '00'}`;
  })();

  const handleToggleReminder = async () => {
    setFeedback(null);
    if (!settings.enabled) {
      setBusy(true);
      const perm = await requestNotificationPermission();
      setBusy(false);
      onPermissionChange(perm);
      if (perm === 'granted') {
        onUpdateSettings({ ...settings, enabled: true });
        setFeedback(`Rappel activé pour chaque matin à ${displayTime}.`);
      } else if (perm === 'denied') {
        setFeedback(
          'Les notifications sont bloquées par votre navigateur. Utilisez Google Agenda ou le fichier .ics ci-dessous pour une alarme garantie.',
        );
      } else {
        setFeedback('Vous pouvez activer le rappel, synchroniser Google Agenda ou télécharger le fichier .ics.');
      }
    } else {
      onUpdateSettings({ ...settings, enabled: false });
      setFeedback('Rappel navigateur mis en pause.');
    }
  };

  const handleTestNotification = async () => {
    setFeedback(null);
    let currentPerm = permission;
    if (currentPerm === 'default') {
      currentPerm = await requestNotificationPermission();
      onPermissionChange(currentPerm);
    }
    if (currentPerm !== 'granted') {
      setFeedback(
        'Autorisez d’abord les notifications dans le navigateur pour tester l’alerte, ou connectez Google Agenda.',
      );
      return;
    }
    const ok = await showMeditationNotification(featuredEntry, {
      titlePrefix: `Test du rappel de ${displayTime}`,
    });
    setFeedback(
      ok
        ? 'Notification de test envoyée.'
        : 'Impossible d’afficher la notification dans cet onglet.',
    );
  };

  const handleDownloadICS = () => {
    downloadReminderICS(settings.time);
    setFeedback(
      `Fichier calendrier téléchargé : ouvrez-le pour ajouter une alarme quotidienne à ${displayTime} pendant les 365 jours de 2027.`,
    );
  };

  const ensureToken = async (): Promise<string | null> => {
    if (accessToken) return accessToken;
    return onRequestGoogleAuth(true);
  };

  const requestPushTodayVerse = () => {
    setConfirmState({
      title: 'Ajouter ce verset à Google Agenda ?',
      description: `Un événement sera créé dans votre agenda principal :\n• Titre : ${featuredEntry.reference} — ${featuredEntry.title}\n• Date : ${featuredEntry.displayDate} à ${displayTime}\n• Notification push : à l’heure exacte (0 min avant).`,
      confirmLabel: 'Ajouter à Google Agenda',
      action: async () => {
        setBusy(true);
        setFeedback(null);
        try {
          const token = await ensureToken();
          if (!token) {
            setFeedback('Autorisation Google Agenda annulée.');
            return;
          }
          const appUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
          await createSingleVerseEvent(token, featuredEntry, settings.time, appUrl);
          await onCalendarSyncUpdate({ reminderTime: settings.time, pushedIncrement: 1 });
          setFeedback(
            `Verset « ${featuredEntry.reference} » ajouté à votre Google Agenda avec rappel push à ${displayTime}.`,
          );
        } catch (err) {
          setFeedback(
            err instanceof CalendarAuthError
              ? err.message
              : err instanceof Error
                ? err.message
                : 'Impossible d’ajouter l’événement à Google Agenda.',
          );
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const requestScheduleYearlySeries = () => {
    setConfirmState({
      title: `Programmer les 365 jours à ${displayTime} ?`,
      description: `Cela créera un rendez-vous quotidien récurrent dans votre Google Agenda principal à partir du ${featuredEntry.displayDate} (365 jours) à ${displayTime}, avec notification push sur téléphone et ordinateur.`,
      confirmLabel: 'Programmer dans Google Agenda',
      action: async () => {
        setBusy(true);
        setFeedback(null);
        try {
          const token = await ensureToken();
          if (!token) {
            setFeedback('Autorisation Google Agenda annulée.');
            return;
          }
          const appUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
          const created = await createDailyRecurringSeries(
            token,
            featuredEntry.date,
            settings.time,
            appUrl,
          );
          await onCalendarSyncUpdate({
            recurringEventId: created.id,
            reminderTime: settings.time,
          });
          setFeedback(
            `Rendez-vous quotidien à ${displayTime} programmé dans votre Google Agenda pour les 365 prochains jours.`,
          );
        } catch (err) {
          setFeedback(
            err instanceof CalendarAuthError
              ? err.message
              : err instanceof Error
                ? err.message
                : 'Impossible de programmer la série Google Agenda.',
          );
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const requestRemoveYearlySeries = () => {
    if (!calendarSync?.recurringEventId) return;
    setConfirmState({
      title: 'Supprimer le rappel récurrent Google Agenda ?',
      description:
        'La série quotidienne MÉDITONS ENSEMBLE sera retirée de votre Google Agenda principal. Vous pourrez la reprogrammer à tout moment.',
      confirmLabel: 'Supprimer de l’agenda',
      destructive: true,
      action: async () => {
        setBusy(true);
        setFeedback(null);
        try {
          const token = await ensureToken();
          if (!token) {
            setFeedback('Autorisation Google Agenda annulée.');
            return;
          }
          await deleteCalendarEvent(token, calendarSync.recurringEventId);
          await onCalendarSyncUpdate({
            recurringEventId: '',
            reminderTime: settings.time,
          });
          setFeedback('Rappel récurrent retiré de Google Agenda.');
        } catch (err) {
          setFeedback(
            err instanceof CalendarAuthError
              ? err.message
              : err instanceof Error
                ? err.message
                : 'Impossible de supprimer l’événement.',
          );
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/[0.12] bg-[#111618] p-6 text-white shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="notif-modal-title" className="font-display text-3xl font-extrabold text-white">
              Rappel matinal à {displayTime}
            </h2>
            <p className="mt-1 text-sm text-white/60">
              Recevez vos notifications push quotidiennes via Google Agenda et votre navigateur.
            </p>
          </div>
          <button
            type="button"
            aria-label="Fermer les réglages de rappel"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          {/* Time selector */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.09] bg-[#0c1012] p-4">
            <div>
              <label htmlFor="reminder-time" className="text-sm font-semibold text-white">
                Heure du rendez-vous
              </label>
              <p className="mt-0.5 text-xs text-white/55">Par défaut tous les matins à 7h00</p>
            </div>
            <input
              id="reminder-time"
              type="time"
              value={settings.time}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  time: e.target.value || '07:00',
                })
              }
              className="rounded-xl border border-white/15 bg-[#161c1f] px-3.5 py-2 text-base font-semibold text-white tabular-nums focus:border-emerald-400 focus:outline-none"
            />
          </div>

          {/* Primary Google Agenda Push Integration */}
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.07] p-4">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-emerald-300" />
              <p className="text-sm font-semibold text-white">
                Notifications push via Google Agenda
              </p>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-white/70">
              Synchronisez directement le verset biblique du jour et votre alerte quotidienne de {displayTime} dans Google Agenda (téléphone & ordinateur, même application fermée).
            </p>

            {!user || !accessToken ? (
              <div className="mt-3.5">
                <GoogleSignInButton
                  label={
                    user ? 'Autoriser Google Agenda' : 'Continuer avec Google pour Google Agenda'
                  }
                  disabled={busy}
                  onClick={() => void onRequestGoogleAuth(true)}
                />
              </div>
            ) : (
              <div className="mt-3.5 space-y-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={requestPushTodayVerse}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-[#0a0d0e] transition hover:bg-emerald-300 cursor-pointer disabled:opacity-50"
                >
                  <CalendarPlus className="h-4 w-4" />
                  <span>Ajouter le verset ({featuredEntry.reference}) à {displayTime}</span>
                </button>

                {calendarSync?.recurringEventId ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/20 bg-black/25 px-3.5 py-2.5">
                    <span className="text-xs text-emerald-200">
                      Série quotidienne active ({calendarSync.reminderTime.replace(':', 'h')})
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={requestRemoveYearlySeries}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-300 hover:text-rose-200 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Retirer</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={requestScheduleYearlySeries}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full border border-emerald-300/35 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-400/20 cursor-pointer disabled:opacity-50"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    <span>Programmer toute l’année 2027 à {displayTime}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Browser notification controls */}
          <div className="rounded-2xl border border-white/[0.09] bg-[#0c1012] p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">Notifications du navigateur</p>
                <p className="mt-0.5 text-xs text-white/55">
                  {permission === 'granted'
                    ? settings.enabled
                      ? `Autorisées et actives chaque jour à ${displayTime}.`
                      : 'Autorisées par le navigateur (actuellement en pause).'
                    : permission === 'denied'
                      ? 'Bloquées dans les réglages du navigateur.'
                      : permission === 'unsupported'
                        ? 'Non prises en charge par ce navigateur.'
                        : 'Non encore autorisées.'}
                </p>
              </div>
              <button
                type="button"
                disabled={busy || permission === 'unsupported'}
                onClick={handleToggleReminder}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-45 ${
                  settings.enabled && permission === 'granted'
                    ? 'border border-white/20 bg-white/10 text-white hover:bg-white/15'
                    : 'bg-white text-[#0a0d0e] hover:bg-white/90'
                }`}
              >
                <Bell className="h-3.5 w-3.5" />
                <span>{settings.enabled && permission === 'granted' ? 'Désactiver' : 'Activer'}</span>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleTestNotification}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/[0.12] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Tester la notification</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadICS}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/[0.12] cursor-pointer"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>Télécharger fichier .ics</span>
              </button>
            </div>
          </div>

          {/* PWA install row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
            <p className="text-xs text-white/55">
              Installez l’app sur votre écran d’accueil pour méditer hors ligne.
            </p>
            <PWAInstallButton variant="compact" showFallbackAlways />
          </div>

          {feedback && (
            <p role="status" className="rounded-xl bg-white/[0.06] px-4 py-2.5 text-xs text-emerald-200">
              {feedback}
            </p>
          )}
        </div>
      </div>

      {confirmState && (
        <ConfirmDialog
          title={confirmState.title}
          description={confirmState.description}
          confirmLabel={confirmState.confirmLabel}
          destructive={confirmState.destructive}
          busy={busy}
          onConfirm={() => void confirmState.action()}
          onCancel={() => setConfirmState(null)}
        />
      )}
    </div>
  );
}
