import { Bell, BookOpen, Check, Heart, Shuffle, Sparkles } from 'lucide-react';
import { PALETTE_STYLES } from '../data/meditations2027';
import type { BrowserNotificationPermission } from '../utils/notifications';
import type { MeditationEntry, NotificationSettings } from '../types/meditation';
import { ArtworkEmblem } from './ArtworkEmblem';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroMeditationProps {
  entry: MeditationEntry;
  isRead: boolean;
  isSaved: boolean;
  notificationSettings: NotificationSettings;
  notificationPermission: BrowserNotificationPermission;
  onReadNow: (entry: MeditationEntry, focusSection?: 'verse' | 'prayer') => void;
  onToggleSave: (date: string) => void;
  onToggleRead: (date: string) => void;
  onRandomPick: () => void;
  onOpenNotifications: () => void;
}

function formatFrenchTime(hhmm: string): string {
  const [rawH, rawM] = hhmm.split(':');
  const h = Number(rawH);
  const m = rawM ?? '00';
  return `${Number.isFinite(h) ? h : rawH}h${m}`;
}

export function HeroMeditation({
  entry,
  isRead,
  isSaved,
  notificationSettings,
  notificationPermission,
  onReadNow,
  onToggleSave,
  onToggleRead,
  onRandomPick,
  onOpenNotifications,
}: HeroMeditationProps) {
  const palette = PALETTE_STYLES[entry.palette];
  const displayTime = formatFrenchTime(notificationSettings.time);
  const maxLen = 215;
  const shortVerse =
    entry.verse.length > maxLen
      ? `${entry.verse.slice(0, maxLen).replace(/\s+\S*$/, '').trim()}…`
      : entry.verse;

  let notifMessage = `Recevez chaque matin à ${displayTime} vos rappels push via Google Agenda et votre navigateur.`;
  if (notificationPermission === 'denied') {
    notifMessage = `Notifications navigateur bloquées : connectez Google Agenda ou téléchargez le rappel ${displayTime} (.ics) pour des alertes quotidiennes garanties.`;
  } else if (notificationSettings.enabled && notificationPermission === 'granted') {
    notifMessage = `Rappel navigateur actif chaque jour à ${displayTime} · Ajoutez aussi vos versets dans Google Agenda pour des notifications push hors navigateur.`;
  } else if (notificationPermission === 'unsupported') {
    notifMessage = `Connectez Google Agenda ou téléchargez le fichier .ics pour recevoir une alerte quotidienne à ${displayTime} sur votre téléphone.`;
  }

  return (
    <section
      className="relative overflow-hidden border-b border-white/[0.06]"
      style={{ backgroundImage: palette.heroGlow }}
    >
      <div className="mx-auto max-w-[1380px] px-4 pb-6 pt-7 sm:px-6 sm:pt-9 lg:px-8 lg:pb-8 lg:pt-10">
        <div className="grid items-center gap-7 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-12">
          {/* Left editorial column */}
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-[0.06em] text-white/70 tabular-nums">
              À la une · Jour {entry.dayOfYear} sur 365 · {entry.displayDate}
            </p>

            <h1 className="font-display mt-2.5 text-[clamp(2.65rem,6vw,4.9rem)] font-extrabold leading-[0.94] tracking-[-0.015em] text-white [text-wrap:balance]">
              {entry.title}
            </h1>

            <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-white/90">
              <span>{entry.reference}</span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span>{entry.sectionLabel}</span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span>{entry.themeLabel}</span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-white/65 tabular-nums">
              <span>{entry.testament}</span>
              <span aria-hidden="true">·</span>
              <span>{entry.book}</span>
              <span aria-hidden="true">·</span>
              <span>{entry.readMinutes} min de méditation</span>
            </div>

            <blockquote className="mt-4 max-w-2xl whitespace-pre-line text-[15px] leading-relaxed text-white/80 italic sm:text-base">
              « {shortVerse} »
            </blockquote>

            <p className="mt-2 text-xs text-white/50">
              {entry.secondaryTheme ? `${entry.secondaryTheme} · ` : ''}Texte de référence · Tradition Louis Segond
            </p>

            {/* Primary action buttons row matching CinéReco */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onReadNow(entry, 'verse')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0a0d0e] transition hover:bg-white/90 whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Méditer ce texte</span>
              </button>

              <button
                type="button"
                aria-pressed={isSaved}
                onClick={() => onToggleSave(entry.date)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition whitespace-nowrap cursor-pointer ${
                  isSaved
                    ? 'border-rose-400/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                    : 'border-white/15 bg-white/[0.05] text-white hover:border-rose-300/35 hover:bg-white/[0.12]'
                }`}
              >
                <Heart
                  className={`h-4 w-4 shrink-0 ${isSaved ? 'text-rose-400' : ''}`}
                  fill={isSaved ? 'currentColor' : 'none'}
                />
                <span>{isSaved ? 'Favori' : 'Ajouter aux favoris'}</span>
              </button>

              <button
                type="button"
                onClick={() => onReadNow(entry, 'prayer')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.12] whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Prière du matin</span>
              </button>

              <button
                type="button"
                onClick={onRandomPick}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.12] whitespace-nowrap cursor-pointer"
              >
                <Shuffle className="h-4 w-4 shrink-0" />
                <span>Choisis pour moi</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleRead(entry.date)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition whitespace-nowrap cursor-pointer ${
                  isRead
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    : 'border-white/15 bg-white/[0.05] text-white hover:bg-white/[0.12]'
                }`}
              >
                <Check className="h-4 w-4 shrink-0" />
                <span>{isRead ? 'Lu' : 'Marquer comme lu'}</span>
              </button>
            </div>
          </div>

          {/* Right luminous iconic emblem matching CinéReco */}
          <div className="hidden justify-center lg:flex">
            <button
              type="button"
              onClick={() => onReadNow(entry, 'verse')}
              aria-label={`Ouvrir la méditation : ${entry.title}`}
              className="group relative flex h-56 w-56 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] transition duration-300 hover:scale-[1.03] hover:border-white/20 cursor-pointer"
            >
              <ArtworkEmblem
                emblem={entry.emblem}
                className="h-40 w-40 drop-shadow-[0_24px_48px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-105"
              />
            </button>
          </div>
        </div>

        {/* CinéReco-inspired daily notification bar right below the hero buttons */}
        <div className="mt-6 flex flex-col gap-3.5 rounded-2xl border border-white/[0.11] bg-[#0e1315]/85 px-5 py-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-white">
              La méditation de {displayTime}
            </h2>
            <p className="mt-0.5 text-sm text-white/60 leading-snug">{notifMessage}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenNotifications}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white transition hover:bg-white/[0.14] whitespace-nowrap cursor-pointer sm:text-sm"
            >
              <Bell className="h-4 w-4 shrink-0" />
              <span>
                {notificationSettings.enabled && notificationPermission === 'granted'
                  ? 'Gérer le rappel'
                  : `Activer à ${displayTime}`}
              </span>
            </button>
            <PWAInstallButton variant="compact" showFallbackAlways />
          </div>
        </div>
      </div>
    </section>
  );
}
