import {
  Bell,
  CalendarCheck,
  CalendarPlus,
  Clock,
  LogOut,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import type {
  CalendarSyncState,
  MeditationEntry,
  NotificationSettings,
  PublicSettings,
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

interface SettingsViewProps {
  settings: NotificationSettings;
  publicSettings: PublicSettings;
  permission: BrowserNotificationPermission;
  featuredEntry: MeditationEntry;
  user: User | null;
  isAdmin: boolean;
  accessToken: string | null;
  googleAuthError: string | null;
  calendarSync: CalendarSyncState | null;
  onUpdateSettings: (next: NotificationSettings) => void;
  onPermissionChange: (perm: BrowserNotificationPermission) => void;
  onRequestGoogleAuth: (forceConsent?: boolean) => Promise<string | null>;
  onCalendarSyncUpdate: (next: {
    recurringEventId?: string;
    reminderTime: string;
    pushedIncrement?: number;
  }) => Promise<void>;
  onOpenAdminSettings: () => void;
  onSignOut: () => Promise<void>;
}

const TIME_PRESETS = ['06:00', '07:00', '08:00', '20:00'];

function formatTimeFR(timeHHMM: string): string {
  const [rawH, rawM] = (timeHHMM || '07:00').split(':');
  const h = Number(rawH);
  return `${Number.isFinite(h) ? h : rawH}h${rawM ?? '00'}`;
}

export function SettingsView({
  settings,
  publicSettings,
  permission,
  featuredEntry,
  user,
  isAdmin,
  accessToken,
  googleAuthError,
  calendarSync,
  onUpdateSettings,
  onPermissionChange,
  onRequestGoogleAuth,
  onCalendarSyncUpdate,
  onOpenAdminSettings,
  onSignOut,
}: SettingsViewProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    action: () => Promise<void>;
  } | null>(null);

  const effectiveTime = settings.time || publicSettings.defaultReminderTime || '07:00';
  const displayTime = formatTimeFR(effectiveTime);
  const recommendedDisplayTime = formatTimeFR(publicSettings.defaultReminderTime || '07:00');
  const isCalendarAuthorized = Boolean(accessToken);
  const isSeriesActive = Boolean(calendarSync?.recurringEventId);
  const switchChecked = isCalendarAuthorized && isSeriesActive;

  const openScheduleYearlyDialog = (tokenToUse?: string | null) => {
    setConfirmState({
      title: `Activer les versets quotidiens à ${displayTime} ?`,
      description: `Un rendez-vous quotidien récurrent sera ajouté dans votre Google Agenda principal à partir du ${featuredEntry.displayDate} (365 jours) à ${displayTime}, avec notification push sur téléphone et ordinateur.`,
      confirmLabel: 'Activer dans Google Agenda',
      action: async () => {
        setBusy(true);
        setFeedback(null);
        setErrorMsg(null);
        try {
          const token = tokenToUse || accessToken || (await onRequestGoogleAuth(true));
          if (!token) {
            setErrorMsg(
              'Autorisation Google Agenda requise pour activer les notifications quotidiennes des versets.',
            );
            return;
          }
          const appUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
          const created = await createDailyRecurringSeries(
            token,
            featuredEntry.date,
            effectiveTime,
            appUrl,
          );
          await onCalendarSyncUpdate({
            recurringEventId: created.id,
            reminderTime: effectiveTime,
          });
          setFeedback(
            `Notifications Google Agenda activées : vous recevrez un rappel quotidien à ${displayTime} pendant 365 jours.`,
          );
        } catch (err) {
          setErrorMsg(
            err instanceof CalendarAuthError
              ? err.message
              : err instanceof Error
                ? err.message
                : 'Impossible d’activer les notifications Google Agenda.',
          );
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const openRemoveYearlyDialog = () => {
    if (!calendarSync?.recurringEventId) return;
    setConfirmState({
      title: 'Désactiver les rappels Google Agenda ?',
      description:
        'La série quotidienne MÉDITONS ENSEMBLE sera retirée de votre Google Agenda principal. Vous pourrez la réactiver à tout moment.',
      confirmLabel: 'Retirer de Google Agenda',
      destructive: true,
      action: async () => {
        setBusy(true);
        setFeedback(null);
        setErrorMsg(null);
        try {
          const token = accessToken || (await onRequestGoogleAuth(true));
          if (!token) {
            setErrorMsg('Autorisation Google Agenda annulée.');
            return;
          }
          await deleteCalendarEvent(token, calendarSync.recurringEventId);
          await onCalendarSyncUpdate({
            recurringEventId: '',
            reminderTime: effectiveTime,
          });
          setFeedback('Les notifications quotidiennes Google Agenda ont été désactivées.');
        } catch (err) {
          setErrorMsg(
            err instanceof CalendarAuthError
              ? err.message
              : err instanceof Error
                ? err.message
                : 'Impossible de retirer la série de Google Agenda.',
          );
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const handleToggleGoogleAgenda = async () => {
    setFeedback(null);
    setErrorMsg(null);

    if (switchChecked) {
      openRemoveYearlyDialog();
      return;
    }

    // Mandatory authorization gate: turning ON requires Google Agenda connection first.
    if (!accessToken) {
      setBusy(true);
      try {
        const token = await onRequestGoogleAuth(true);
        if (!token) {
          setErrorMsg(
            'Connexion Google Agenda requise : veuillez autoriser l’accès à votre Google Agenda pour activer les notifications quotidiennes des versets.',
          );
          return;
        }
        openScheduleYearlyDialog(token);
      } finally {
        setBusy(false);
      }
      return;
    }

    openScheduleYearlyDialog(accessToken);
  };

  const handlePushTodayVerse = () => {
    setFeedback(null);
    setErrorMsg(null);
    setConfirmState({
      title: 'Ajouter le verset du jour à Google Agenda ?',
      description: `Un événement sera créé dans votre agenda principal :\n• Titre : ${featuredEntry.reference} — ${featuredEntry.title}\n• Date : ${featuredEntry.displayDate} à ${displayTime}\n• Notification push : à l’heure exacte.`,
      confirmLabel: 'Ajouter à Google Agenda',
      action: async () => {
        setBusy(true);
        setFeedback(null);
        setErrorMsg(null);
        try {
          const token = accessToken || (await onRequestGoogleAuth(true));
          if (!token) {
            setErrorMsg(
              'Autorisation Google Agenda requise pour ajouter ce verset à votre agenda.',
            );
            return;
          }
          const appUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
          await createSingleVerseEvent(token, featuredEntry, effectiveTime, appUrl);
          await onCalendarSyncUpdate({ reminderTime: effectiveTime, pushedIncrement: 1 });
          setFeedback(
            `Verset « ${featuredEntry.reference} » ajouté à votre Google Agenda avec alerte à ${displayTime}.`,
          );
        } catch (err) {
          setErrorMsg(
            err instanceof CalendarAuthError
              ? err.message
              : err instanceof Error
                ? err.message
                : 'Impossible d’ajouter le verset à Google Agenda.',
          );
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const handleToggleBrowserNotif = async () => {
    setFeedback(null);
    setErrorMsg(null);
    if (!settings.enabled) {
      setBusy(true);
      const perm = await requestNotificationPermission();
      setBusy(false);
      onPermissionChange(perm);
      if (perm === 'granted') {
        onUpdateSettings({ ...settings, time: effectiveTime, enabled: true });
        setFeedback(`Rappel navigateur activé pour chaque matin à ${displayTime}.`);
      } else if (perm === 'denied') {
        setErrorMsg(
          'Les notifications sont bloquées par votre navigateur. Utilisez Google Agenda ci-dessus ou le fichier .ics pour recevoir vos rappels.',
        );
      }
    } else {
      onUpdateSettings({ ...settings, time: effectiveTime, enabled: false });
      setFeedback('Rappel navigateur mis en pause.');
    }
  };

  const handleTestNotification = async () => {
    setFeedback(null);
    setErrorMsg(null);
    let currentPerm = permission;
    if (currentPerm === 'default') {
      currentPerm = await requestNotificationPermission();
      onPermissionChange(currentPerm);
    }
    if (currentPerm !== 'granted') {
      setErrorMsg('Autorisez d’abord les notifications du navigateur pour tester l’alerte.');
      return;
    }
    const ok = await showMeditationNotification(featuredEntry, {
      titlePrefix: `Test du rappel de ${displayTime}`,
    });
    if (ok) {
      setFeedback('Notification de test envoyée.');
    } else {
      setErrorMsg('Impossible d’afficher la notification dans cet onglet.');
    }
  };

  const handleDownloadICS = () => {
    downloadReminderICS(effectiveTime);
    setFeedback(
      `Fichier calendrier téléchargé : ouvrez-le pour ajouter une alarme quotidienne à ${displayTime} pendant les 365 jours de 2027.`,
    );
  };

  const activeError = errorMsg || googleAuthError;

  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[0.08em] text-emerald-300 uppercase">
          Préférences & notifications
        </p>
        <h1 className="font-display mt-1.5 text-4xl font-extrabold text-white sm:text-5xl">
          Paramètres
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/65">
          Activez vos notifications quotidiennes des versets bibliques via Google Agenda et choisissez l’heure de votre rendez-vous spirituel.
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className="mb-5 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100"
        >
          {feedback}
        </div>
      )}

      {activeError && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm leading-relaxed text-rose-200"
        >
          {activeError}
        </div>
      )}

      <div className="space-y-6">
        {/* Card 1: Mandatory Google Agenda Notification Activation */}
        <div className="rounded-3xl border border-emerald-400/25 bg-[#0e1514] p-6 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2.5">
                <CalendarCheck className="mt-1 h-5 w-5 shrink-0 text-emerald-300" />
                <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Notifications via Google Agenda
                </h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                Recevez vos versets bibliques chaque jour à <span className="font-semibold text-white">{displayTime}</span> sur téléphone et ordinateur, même lorsque la plateforme est fermée. L’activation nécessite d’autoriser la connexion à votre Google Agenda.
              </p>

              <p className="mt-3 text-xs font-medium text-white/60">
                Statut :{' '}
                {switchChecked ? (
                  <span className="font-semibold text-emerald-300">
                    Activé chaque jour à {formatTimeFR(calendarSync?.reminderTime || effectiveTime)}
                  </span>
                ) : isCalendarAuthorized ? (
                  <span className="font-semibold text-amber-200">
                    Google Agenda autorisé — prêt à activer le rappel quotidien
                  </span>
                ) : (
                  <span className="font-semibold text-white/80">
                    Autorisation Google Agenda requise
                  </span>
                )}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={switchChecked}
              aria-label="Activer les notifications via Google Agenda"
              disabled={busy}
              onClick={() => void handleToggleGoogleAgenda()}
              className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition cursor-pointer disabled:opacity-50 ${
                switchChecked
                  ? 'border-emerald-300 bg-emerald-400'
                  : 'border-white/20 bg-white/10'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 rounded-full bg-white shadow transition-transform ${
                  switchChecked ? 'translate-x-7 bg-[#0a0d0e]' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="mt-6 border-t border-white/[0.08] pt-5">
            {!isCalendarAuthorized ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-amber-200/90">
                  Obligatoire pour les notifications Google Agenda : autorisez l’accès ci-dessous afin de recevoir chaque verset biblique par jour.
                </p>
                <div className="w-full shrink-0 sm:w-auto sm:min-w-[270px]">
                  <GoogleSignInButton
                    label="Autoriser Google Agenda"
                    disabled={busy}
                    onClick={() => void handleToggleGoogleAgenda()}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                {!isSeriesActive ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => openScheduleYearlyDialog(accessToken)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#0a0d0e] transition hover:bg-emerald-300 cursor-pointer disabled:opacity-50"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    <span>Activer les 365 jours à {displayTime}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={openRemoveYearlyDialog}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-rose-400/35 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Désactiver la série annuelle</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={handlePushTodayVerse}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-emerald-300/35 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-400/20 cursor-pointer disabled:opacity-50"
                >
                  <CalendarPlus className="h-4 w-4" />
                  <span>Ajouter le verset ({featuredEntry.reference}) à {displayTime}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Card 2: Daily Reminder Time */}
        <div className="rounded-3xl border border-white/[0.09] bg-[#101517] p-6 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <label
                htmlFor="settings-reminder-time"
                className="flex items-center gap-2 text-base font-semibold text-white"
              >
                <Clock className="h-4 w-4 text-emerald-300" />
                <span>Heure du rappel quotidien</span>
              </label>
              <p className="mt-1 text-xs text-white/55">
                Heure recommandée par l’administrateur : {recommendedDisplayTime}
              </p>
            </div>
            <input
              id="settings-reminder-time"
              type="time"
              value={effectiveTime}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  time: e.target.value || '07:00',
                })
              }
              className="w-full rounded-xl border border-white/15 bg-[#0b0f11] px-4 py-2.5 text-base font-semibold text-white tabular-nums focus:border-emerald-400 focus:outline-none sm:w-auto"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {TIME_PRESETS.map((preset) => {
              const active = effectiveTime === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, time: preset })}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold tabular-nums transition cursor-pointer ${
                    active
                      ? 'border-emerald-300 bg-emerald-400 text-[#0a0d0e]'
                      : 'border-white/15 bg-white/[0.04] text-white/75 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {formatTimeFR(preset)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Card 3: Browser notifications, ICS & offline install */}
        <div className="rounded-3xl border border-white/[0.09] bg-[#101517] p-6 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Notifications du navigateur & calendrier hors ligne
              </h2>
              <p className="mt-1 text-xs text-white/55">
                {permission === 'granted'
                  ? settings.enabled
                    ? `Actives dans ce navigateur chaque matin à ${displayTime}.`
                    : 'Autorisées par le navigateur (actuellement en pause).'
                  : permission === 'denied'
                    ? 'Bloquées par votre navigateur. Privilégiez Google Agenda ou le fichier .ics.'
                    : permission === 'unsupported'
                      ? 'Non prises en charge par ce navigateur.'
                      : 'Option complémentaire lorsque l’application est ouverte.'}
              </p>
            </div>
            <button
              type="button"
              disabled={busy || permission === 'unsupported'}
              onClick={() => void handleToggleBrowserNotif()}
              className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-45 ${
                settings.enabled && permission === 'granted'
                  ? 'border border-white/20 bg-white/10 text-white hover:bg-white/15'
                  : 'bg-white text-[#0a0d0e] hover:bg-white/90'
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              <span>{settings.enabled && permission === 'granted' ? 'Désactiver' : 'Activer'}</span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleTestNotification()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/[0.12] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Tester la notification</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadICS}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-white/90 transition hover:bg-white/[0.12] cursor-pointer"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Télécharger le fichier .ics</span>
            </button>
            <PWAInstallButton variant="compact" showFallbackAlways />
          </div>
        </div>

        {/* Card 4: Admin shortcut (strictly visible ONLY to verified admin) */}
        {isAdmin && user && (
          <div className="rounded-3xl border border-emerald-400/25 bg-[#0e1514] p-6 sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.06em] text-emerald-300 uppercase">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Administrateur vérifié</span>
                </p>
                <h2 className="font-display mt-1.5 text-2xl font-extrabold text-white">
                  Paramètres administrateur
                </h2>
                <p className="mt-1 text-xs text-white/65">
                  Connecté en tant que <span className="font-medium text-white">{user.email}</span>. Gérez l’heure par défaut de la plateforme, l’accès Google Agenda et les liens directs.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenAdminSettings}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-emerald-400 px-5 py-2 text-xs font-semibold text-[#0a0d0e] transition hover:bg-emerald-300 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Ouvrir les paramètres admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white/85 transition hover:bg-white/[0.12] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>
          </div>
        )}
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
    </section>
  );
}
