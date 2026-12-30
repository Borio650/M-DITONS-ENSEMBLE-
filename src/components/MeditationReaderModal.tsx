import {
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PALETTE_STYLES } from '../data/meditations2027';
import type { MeditationEntry } from '../types/meditation';
import { ArtworkEmblem } from './ArtworkEmblem';
import { ConfirmDialog } from './ConfirmDialog';

interface MeditationReaderModalProps {
  entry: MeditationEntry;
  focusSection?: 'verse' | 'prayer';
  isRead: boolean;
  isSaved: boolean;
  note: string;
  hasPrev: boolean;
  hasNext: boolean;
  isSignedIn: boolean;
  isAdmin?: boolean;
  reminderTime: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleRead: (date: string) => void;
  onToggleSave: (date: string) => void;
  onSaveNote: (date: string, text: string) => void;
  onPushToCalendar: (entry: MeditationEntry) => Promise<string>;
  onEditInAdmin?: (date: string) => void;
}

export function MeditationReaderModal({
  entry,
  focusSection = 'verse',
  isRead,
  isSaved,
  note,
  hasPrev,
  hasNext,
  isSignedIn,
  isAdmin = false,
  reminderTime,
  onClose,
  onPrev,
  onNext,
  onToggleRead,
  onToggleSave,
  onSaveNote,
  onPushToCalendar,
  onEditInAdmin,
}: MeditationReaderModalProps) {
  const [draftNote, setDraftNote] = useState(note);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [calendarFeedback, setCalendarFeedback] = useState<string | null>(null);
  const [calendarBusy, setCalendarBusy] = useState(false);
  const [confirmPush, setConfirmPush] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const prayerRef = useRef<HTMLDivElement>(null);
  const palette = PALETTE_STYLES[entry.palette];

  useEffect(() => {
    setDraftNote(note);
    setNoteSavedFeedback(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [entry.date, note]);

  useEffect(() => {
    if (focusSection === 'prayer' && prayerRef.current) {
      prayerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [focusSection, entry.date]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [onClose]);

  const handleSpeakToggle = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const parts = [entry.title, entry.reference, entry.verse];
    if (entry.prayer.trim()) parts.push(`Prière : ${entry.prayer}`);
    if (entry.reflection.trim()) parts.push(`Exhortation : ${entry.reflection}`);
    const text = parts.join('. ');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.rate = 0.94;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = async () => {
    const blocks = [
      `${entry.title} — ${entry.reference} (${entry.displayDate})`,
      `« ${entry.verse} »`,
    ];
    if (entry.prayer.trim()) blocks.push(`Prière : ${entry.prayer}`);
    if (entry.reflection.trim()) blocks.push(`Exhortation : ${entry.reflection}`);
    blocks.push('— MÉDITONS ENSEMBLE');
    const shareText = blocks.join('\n\n');
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedFeedback(true);
      setTimeout(() => setCopiedFeedback(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSaveNoteSubmit = () => {
    onSaveNote(entry.date, draftNote);
    setNoteSavedFeedback(true);
    setTimeout(() => setNoteSavedFeedback(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-0 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative flex h-full w-full max-w-3xl flex-col overflow-hidden border border-white/[0.12] bg-[#0e1315] shadow-2xl sm:max-h-[90vh] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top visual banner */}
        <div
          className="relative shrink-0 border-b border-white/[0.09] px-5 pb-6 pt-5 sm:px-8"
          style={{ background: palette.cardGradient }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-white/80 tabular-nums">
              <span>Jour {entry.dayOfYear} / 365</span>
              <span aria-hidden="true">·</span>
              <span>{entry.displayDate}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Jour précédent"
                disabled={!hasPrev}
                onClick={onPrev}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white transition hover:bg-black/40 disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Jour suivant"
                disabled={!hasNext}
                onClick={onNext}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white transition hover:bg-black/40 disabled:opacity-35 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Fermer la méditation"
                onClick={onClose}
                className="ml-1 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white transition hover:bg-black/40 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-6">
            <div className="min-w-0">
              <h2
                id="reader-title"
                className="font-display text-3xl font-extrabold leading-[0.98] text-white sm:text-5xl [text-wrap:balance]"
              >
                {entry.title}
              </h2>
              <p className="mt-2.5 text-sm font-medium text-white/90">
                {entry.reference} · {entry.sectionLabel} · {entry.themeLabel}
              </p>
            </div>
            <ArtworkEmblem
              emblem={entry.emblem}
              className="hidden h-20 w-20 shrink-0 drop-shadow-[0_10px_22px_rgba(0,0,0,0.45)] sm:block"
            />
          </div>

          {/* Action strip */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleRead(entry.date)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                isRead
                  ? 'bg-emerald-400 text-[#0a0d0e]'
                  : 'bg-white text-[#0a0d0e] hover:bg-white/90'
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              <span>{isRead ? 'Lu aujourd’hui' : 'Marquer comme lu'}</span>
            </button>

            <button
              type="button"
              aria-pressed={isSaved}
              onClick={() => onToggleSave(entry.date)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                isSaved
                  ? 'border-rose-300/60 bg-rose-500/25 text-rose-100'
                  : 'border-white/20 bg-black/25 text-white hover:border-rose-300/45 hover:bg-black/40'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${isSaved ? 'text-rose-300' : ''}`}
                fill={isSaved ? 'currentColor' : 'none'}
              />
              <span>{isSaved ? 'Favori' : 'Favoris'}</span>
            </button>

            <button
              type="button"
              onClick={handleSpeakToggle}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-black/25 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-black/40 cursor-pointer"
            >
              {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span>{isSpeaking ? 'Arrêter la lecture' : 'Écouter'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-black/25 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-black/40 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copiedFeedback ? 'Verset copié' : 'Copier'}</span>
            </button>

            <button
              type="button"
              disabled={calendarBusy}
              onClick={() => {
                setCalendarFeedback(null);
                setConfirmPush(true);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-emerald-300/35 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500/30 cursor-pointer disabled:opacity-50"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Google Agenda</span>
            </button>
          </div>

          {calendarFeedback && (
            <p role="status" className="mt-3 rounded-xl bg-black/35 px-3.5 py-2 text-xs text-emerald-100">
              {calendarFeedback}
            </p>
          )}
        </div>

        {/* Scrollable reading body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          {/* Psalm reading range summary when present */}
          {entry.psalmRange && entry.psalmRange.length > 0 && (
            <div className="mb-6 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.07] px-4 py-3 text-sm text-emerald-100">
              <span className="font-semibold">Parcours 1er janvier – 30 avril : </span>
              {entry.psalmRange.length === 1
                ? `Psaume ${entry.psalmRange[0]} (saison Psaumes 32 à 150 · verset(s) choisi(s) pour ce jour).`
                : `Psaumes ${entry.psalmRange.join(', ')} (${entry.psalmRange.length} psaumes du parcours 32 à 150).`}
            </div>
          )}

          {/* Scripture quote */}
          <section aria-label="Verset biblique">
            <h3 className="text-xs font-medium tracking-[0.06em] text-white/50">
              {entry.verse.includes('\n') ? 'Versets du jour' : 'Verset du jour'}
            </h3>
            <blockquote className="mt-2.5 whitespace-pre-line text-xl leading-relaxed text-white italic sm:text-[22px]">
              « {entry.verse} »
            </blockquote>
            <p className="mt-2 text-xs text-white/55">
              {entry.reference} · {entry.testament} · Tradition Louis Segond
            </p>
          </section>

          <hr className="my-7 border-white/[0.08]" />

          {/* Prayer */}
          <section ref={prayerRef} aria-label="Prière du matin">
            <h3 className="text-xs font-medium tracking-[0.06em] text-emerald-300/90">
              Prière du matin
            </h3>
            {entry.prayer.trim() ? (
              <p className="mt-2.5 max-w-prose whitespace-pre-line rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-4 text-[15px] leading-[1.75] text-white/90 italic sm:text-base">
                {entry.prayer}
              </p>
            ) : (
              <p className="mt-2.5 max-w-prose rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.02] px-5 py-4 text-sm text-white/45">
                La prière de ce jour sera publiée prochainement par l’administrateur.
              </p>
            )}
          </section>

          <hr className="my-7 border-white/[0.08]" />

          {/* Admin-only Exhortation (strictly after verse and prayer) */}
          <section aria-label="Exhortation de l’administrateur">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-medium tracking-[0.06em] text-white/50">
                Exhortation
              </h3>
              {isAdmin && onEditInAdmin && (
                <button
                  type="button"
                  onClick={() => onEditInAdmin(entry.date)}
                  className="text-xs font-medium text-emerald-300 underline-offset-4 hover:underline cursor-pointer"
                >
                  {entry.reflection.trim() ? 'Modifier l’exhortation (Admin)' : 'Rédiger verset, prière & exhortation (Admin)'}
                </button>
              )}
            </div>

            {entry.reflection.trim() ? (
              <>
                <p className="mt-2.5 max-w-prose whitespace-pre-line text-[15px] leading-[1.78] text-white/85 sm:text-base">
                  {entry.reflection}
                </p>
                <p className="mt-2 text-xs text-white/45">
                  Exhortation rédigée et publiée par l’administrateur.
                </p>
              </>
            ) : (
              <div className="mt-2.5 rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] px-5 py-4">
                <p className="text-sm text-white/60">
                  Aucune exhortation publiée pour ce jour pour le moment.
                </p>
                <p className="mt-1 text-xs text-white/40">
                  Seul l’administrateur choisit les versets, écrit la prière et rédige l’exhortation.
                </p>
              </div>
            )}
          </section>

          <hr className="my-7 border-white/[0.08]" />

          {/* Personal journal note (strictly private to each reader) */}
          <section aria-label="Mes notes personnelles privées">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="journal-note-input"
                className="text-xs font-medium tracking-[0.06em] text-white/50"
              >
                Mes notes personnelles (privées)
              </label>
              {noteSavedFeedback && (
                <span className="text-xs font-medium text-emerald-300">Note enregistrée</span>
              )}
            </div>
            <textarea
              id="journal-note-input"
              rows={4}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="Écrivez une pensée personnelle pour vous-même (ne modifie pas la méditation publique)…"
              className="mt-2.5 w-full resize-y rounded-2xl border border-white/[0.12] bg-[#141a1d] px-4 py-3 text-sm leading-relaxed text-white placeholder:text-white/35 focus:border-emerald-400/70 focus:outline-none"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-white/45">
                {isSignedIn
                  ? 'Visible uniquement par vous, synchronisée sur votre compte Google.'
                  : 'Visible uniquement sur cet appareil, accessible hors ligne.'}
              </span>
              <button
                type="button"
                onClick={handleSaveNoteSubmit}
                className="min-h-[38px] rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#0a0d0e] transition hover:bg-white/90 cursor-pointer"
              >
                Enregistrer la note
              </button>
            </div>
          </section>
        </div>
      </div>

      {confirmPush && (
        <ConfirmDialog
          title="Ajouter ce verset à Google Agenda ?"
          description={`Événement : ${entry.reference} — ${entry.title}\nDate : ${entry.displayDate} à ${reminderTime.replace(':', 'h')}\nAlerte push : notification à l’heure exacte.`}
          confirmLabel="Ajouter à l’agenda"
          busy={calendarBusy}
          onConfirm={async () => {
            setCalendarBusy(true);
            try {
              const msg = await onPushToCalendar(entry);
              setCalendarFeedback(msg);
            } catch (err) {
              setCalendarFeedback(
                err instanceof Error ? err.message : 'Erreur Google Agenda.',
              );
            } finally {
              setCalendarBusy(false);
              setConfirmPush(false);
            }
          }}
          onCancel={() => setConfirmPush(false)}
        />
      )}
    </div>
  );
}
