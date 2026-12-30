import {
  CalendarPlus,
  Eye,
  FilePenLine,
  Globe,
  Lock,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { PALETTE_STYLES, SECTION_LABELS, THEME_LABELS } from '../data/meditations2027';
import { BLUEPRINT_LIMITS } from '../lib/validation';
import {
  createAdminNote,
  deleteAdminNote,
  publishMeditation,
  saveAdminDraft,
  savePublicSettings,
  unpublishMeditation,
} from '../services/firestoreService';
import type {
  AdminDraft,
  AdminNote,
  AdminNoteCategory,
  ColorPaletteKey,
  EmblemKind,
  MeditationEntry,
  PublicSettings,
  PublishedMeditationOverride,
  ThemeId,
} from '../types/meditation';
import { CalendarAuthError, pushMultipleVerseEvents } from '../utils/googleCalendar';
import { ConfirmDialog } from './ConfirmDialog';
import { GoogleSignInButton } from './AuthModal';

interface AdminViewProps {
  user: User | null;
  isAdmin: boolean;
  baseEntries: MeditationEntry[];
  publishedOverrides: Record<string, PublishedMeditationOverride>;
  drafts: Record<string, AdminDraft>;
  publicSettings: PublicSettings;
  adminNotes: AdminNote[];
  accessToken: string | null;
  defaultReminderTime: string;
  initialDate?: string;
  onRefreshAdminData: () => Promise<void>;
  onRefreshPublicData: () => Promise<void>;
  onPreviewPublic: () => void;
  onRequestGoogleAuth: (forceConsent?: boolean) => Promise<string | null>;
}

type AdminTab = 'editor' | 'announcement' | 'notes_agenda';

const THEMES = Object.keys(THEME_LABELS) as ThemeId[];
const PALETTES = Object.keys(PALETTE_STYLES) as ColorPaletteKey[];
const EMBLEMS: EmblemKind[] = [
  'book',
  'harp',
  'olive',
  'lamp',
  'crown',
  'dove',
  'star',
  'scroll',
  'waves',
  'anchor',
  'wheat',
  'cross',
  'flame',
  'sun',
  'heart',
  'shield',
  'path',
  'chalice',
];

export function AdminView({
  user,
  isAdmin,
  baseEntries,
  publishedOverrides,
  drafts,
  publicSettings,
  adminNotes,
  accessToken,
  defaultReminderTime,
  initialDate,
  onRefreshAdminData,
  onRefreshPublicData,
  onPreviewPublic,
  onRequestGoogleAuth,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('editor');
  const [selectedDate, setSelectedDate] = useState(initialDate || baseEntries[0]?.date || '2027-01-01');
  const [monthFilter, setMonthFilter] = useState<number>(() => {
    const match = initialDate ? baseEntries.find((e) => e.date === initialDate) : undefined;
    return match ? match.month : 1;
  });
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Editor form state
  const [title, setTitle] = useState('');
  const [reference, setReference] = useState('');
  const [verse, setVerse] = useState('');
  const [reflection, setReflection] = useState('');
  const [prayer, setPrayer] = useState('');
  const [theme, setTheme] = useState<ThemeId>('sagesse');
  const [palette, setPalette] = useState<ColorPaletteKey>('emerald');
  const [emblem, setEmblem] = useState<EmblemKind>('path');
  const [internalNote, setInternalNote] = useState('');

  // Announcement settings state
  const [announcementTitle, setAnnouncementTitle] = useState(publicSettings.announcementTitle);
  const [announcementBody, setAnnouncementBody] = useState(publicSettings.announcementBody);
  const [featuredDateOverride, setFeaturedDateOverride] = useState(publicSettings.featuredDateOverride);
  const [settingsReminderTime, setSettingsReminderTime] = useState(
    publicSettings.defaultReminderTime || defaultReminderTime,
  );

  // Private admin note state
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteCategory, setNewNoteCategory] = useState<AdminNoteCategory>('editorial');

  // Google Agenda batch push state
  const [pushTime, setPushTime] = useState(defaultReminderTime || '07:00');
  const [pushCount, setPushCount] = useState<1 | 7>(1);
  const [pushProgress, setPushProgress] = useState<string | null>(null);

  // Explicit confirmation dialog state
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    action: () => Promise<void>;
  } | null>(null);

  useEffect(() => {
    setAnnouncementTitle(publicSettings.announcementTitle);
    setAnnouncementBody(publicSettings.announcementBody);
    setFeaturedDateOverride(publicSettings.featuredDateOverride);
    setSettingsReminderTime(publicSettings.defaultReminderTime || '07:00');
  }, [publicSettings]);

  const monthEntries = useMemo(
    () => baseEntries.filter((e) => e.month === monthFilter),
    [baseEntries, monthFilter],
  );

  const currentBase = useMemo(
    () => baseEntries.find((e) => e.date === selectedDate) ?? baseEntries[0],
    [baseEntries, selectedDate],
  );

  useEffect(() => {
    if (!currentBase) return;
    const draft = drafts[currentBase.date];
    const pub = publishedOverrides[currentBase.date];
    const source = draft ?? pub ?? currentBase;
    setTitle(source.title);
    setReference(source.reference);
    setVerse(source.verse);
    setReflection(source.reflection);
    setPrayer(source.prayer);
    setTheme(source.theme);
    setPalette(source.palette);
    setEmblem(source.emblem);
    setInternalNote(draft?.internalNote ?? '');
  }, [currentBase, drafts, publishedOverrides]);

  if (!user || !isAdmin) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-white/[0.1] bg-[#111618] p-8 sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-white/70">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display mt-4 text-4xl font-extrabold text-white">
            Espace administrateur réservé
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-white/65">
            {!user
              ? 'Connectez-vous avec votre compte Google administrateur vérifié pour accéder à votre espace privé de gestion et publier les méditations.'
              : 'Ce compte Google n’est pas autorisé à accéder à l’espace administrateur. Cette zone est strictement réservée au compte administrateur vérifié.'}
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3">
            {!user && (
              <div className="w-full max-w-xs">
                <GoogleSignInButton
                  label="Se connecter avec Google (Admin)"
                  disabled={busy}
                  onClick={() => void onRequestGoogleAuth(false)}
                />
              </div>
            )}
            <button
              type="button"
              onClick={onPreviewPublic}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2 text-sm font-medium text-white transition hover:bg-white/[0.12] cursor-pointer"
            >
              <Eye className="h-4 w-4" />
              <span>Retourner à la vue publique</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const draftCount = Object.values(drafts).filter((d) => d.status === 'draft').length;
  const publishedCount = Object.keys(publishedOverrides).length;
  const currentIsPublished = Boolean(publishedOverrides[selectedDate]);
  const currentHasDraft = drafts[selectedDate]?.status === 'draft';

  const handleSaveDraft = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await saveAdminDraft(user.uid, {
        date: selectedDate,
        title,
        reference,
        verse,
        reflection,
        prayer,
        theme,
        palette,
        emblem,
        internalNote,
        status: 'draft',
      });
      await onRefreshAdminData();
      setFeedback('Brouillon privé enregistré : invisible pour les autres utilisateurs.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erreur lors de l’enregistrement.');
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await publishMeditation(user.uid, {
        date: selectedDate,
        title,
        reference,
        verse,
        reflection,
        prayer,
        theme,
        palette,
        emblem,
        internalNote,
      });
      await Promise.all([onRefreshAdminData(), onRefreshPublicData()]);
      setFeedback('Méditation publiée pour tous les utilisateurs (votre note interne reste privée).');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erreur lors de la publication.');
    } finally {
      setBusy(false);
    }
  };

  const requestUnpublish = () => {
    setConfirmState({
      title: 'Retirer la publication personnalisée ?',
      description: `Les utilisateurs reverront le texte d’origine de 2027 pour le ${currentBase.displayDate}. Votre brouillon privé restera conservé.`,
      confirmLabel: 'Retirer pour les utilisateurs',
      destructive: true,
      action: async () => {
        setBusy(true);
        setFeedback(null);
        try {
          await unpublishMeditation(selectedDate);
          await Promise.all([onRefreshAdminData(), onRefreshPublicData()]);
          setFeedback('Publication retirée : le texte de base 2027 est à nouveau affiché au public.');
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const handleSavePublicSettings = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await savePublicSettings(user.uid, {
        announcementTitle,
        announcementBody,
        featuredDateOverride,
        defaultReminderTime: settingsReminderTime,
      });
      await onRefreshPublicData();
      setFeedback('Paramètres publics mis à jour et visibles immédiatement par les utilisateurs.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddAdminNote = async () => {
    if (!newNoteTitle.trim() || !newNoteContent.trim()) return;
    setBusy(true);
    setFeedback(null);
    try {
      await createAdminNote(user.uid, newNoteTitle, newNoteContent, newNoteCategory);
      setNewNoteTitle('');
      setNewNoteContent('');
      await onRefreshAdminData();
      setFeedback('Note privée ajoutée à votre carnet administrateur.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Impossible d’ajouter la note.');
    } finally {
      setBusy(false);
    }
  };

  const requestDeleteNote = (note: AdminNote) => {
    setConfirmState({
      title: 'Supprimer cette note privée ?',
      description: `La note « ${note.title} » sera définitivement supprimée de votre espace administrateur.`,
      confirmLabel: 'Supprimer',
      destructive: true,
      action: async () => {
        setBusy(true);
        try {
          await deleteAdminNote(note.id);
          await onRefreshAdminData();
          setFeedback('Note privée supprimée.');
        } finally {
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  const requestBatchPushCalendar = () => {
    const startIdx = baseEntries.findIndex((e) => e.date === selectedDate);
    const slice = baseEntries
      .slice(Math.max(0, startIdx), Math.max(0, startIdx) + pushCount)
      .map((entry) => {
        const pub = publishedOverrides[entry.date];
        return pub ? { ...entry, ...pub } : entry;
      });

    setConfirmState({
      title: `Envoyer ${slice.length} verset(s) vers Google Agenda ?`,
      description: `Chaque événement sera ajouté à ${pushTime.replace(':', 'h')} avec alerte push (notification à l’heure exacte) :\n• ${slice
        .map((s) => `${s.shortDate} — ${s.reference}`)
        .join('\n• ')}`,
      confirmLabel: `Ajouter ${slice.length} événement(s)`,
      action: async () => {
        setBusy(true);
        setFeedback(null);
        setPushProgress('Connexion à Google Agenda…');
        try {
          const token = accessToken || (await onRequestGoogleAuth(true));
          if (!token) {
            setFeedback('Autorisation Google Agenda annulée.');
            return;
          }
          const appUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
          await pushMultipleVerseEvents(token, slice, pushTime, appUrl, (done, total) => {
            setPushProgress(`Ajout ${done}/${total} dans Google Agenda…`);
          });
          setFeedback(`${slice.length} verset(s) publié(s) ajoutés dans votre Google Agenda avec rappel push à ${pushTime.replace(':', 'h')}.`);
        } catch (err) {
          if (err instanceof CalendarAuthError) {
            setFeedback(err.message);
          } else {
            setFeedback(err instanceof Error ? err.message : 'Erreur Google Agenda.');
          }
        } finally {
          setPushProgress(null);
          setBusy(false);
          setConfirmState(null);
        }
      },
    });
  };

  return (
    <section className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Private Admin Banner */}
      <div className="flex flex-col gap-5 rounded-3xl border border-emerald-400/25 bg-[#0e1514] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] text-emerald-300 uppercase">
            <ShieldCheck className="h-4 w-4" />
            <span>Espace administrateur privé · invisible au public</span>
          </p>
          <h1 className="font-display mt-2 text-4xl font-extrabold text-white sm:text-5xl">
            Studio éditorial 2027
          </h1>
          <p className="mt-1.5 text-sm text-white/65">
            Vos brouillons et notes internes restent strictement privés. Seuls les textes publiés et l’annonce active apparaissent aux utilisateurs.
          </p>
        </div>

        <button
          type="button"
          onClick={onPreviewPublic}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-white/20 bg-white text-sm font-semibold text-[#0a0d0e] px-5 py-2.5 transition hover:bg-white/90 whitespace-nowrap cursor-pointer"
        >
          <Eye className="h-4 w-4" />
          <span>Voir la vue publique</span>
        </button>
      </div>

      {/* Summary metrics */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.09] bg-[#101517] p-5">
          <p className="text-xs font-medium text-white/55">Brouillons privés</p>
          <p className="font-display mt-1 text-3xl font-extrabold text-amber-300 tabular-nums">
            {draftCount}
          </p>
          <p className="mt-0.5 text-xs text-white/45">Non visibles des utilisateurs</p>
        </div>
        <div className="rounded-2xl border border-white/[0.09] bg-[#101517] p-5">
          <p className="text-xs font-medium text-white/55">Éditions publiées</p>
          <p className="font-display mt-1 text-3xl font-extrabold text-emerald-300 tabular-nums">
            {publishedCount}
          </p>
          <p className="mt-0.5 text-xs text-white/45">Actives sur la vue publique</p>
        </div>
        <div className="rounded-2xl border border-white/[0.09] bg-[#101517] p-5">
          <p className="text-xs font-medium text-white/55">Notes internes privées</p>
          <p className="font-display mt-1 text-3xl font-extrabold text-white tabular-nums">
            {adminNotes.length}
          </p>
          <p className="mt-0.5 text-xs text-white/45">Carnet administrateur</p>
        </div>
      </div>

      {/* Internal Admin Tabs */}
      <div className="mt-7 flex flex-wrap gap-2">
        {(
          [
            { id: 'editor', label: 'Éditeur & publication', icon: FilePenLine },
            { id: 'announcement', label: 'Annonce publique', icon: Megaphone },
            { id: 'notes_agenda', label: 'Notes privées & Google Agenda', icon: CalendarPlus },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setActiveTab(id);
              setFeedback(null);
            }}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition cursor-pointer ${
              activeTab === id
                ? 'border-white bg-white text-[#0a0d0e] font-semibold'
                : 'border-white/[0.12] bg-[#121719] text-white/75 hover:border-white/25 hover:text-white'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {feedback && (
        <p
          role="status"
          className="mt-5 rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.08] px-4 py-3 text-sm text-emerald-100"
        >
          {feedback}
        </p>
      )}

      {/* TAB 1: Daily Meditation Editor (Draft vs Published) */}
      {activeTab === 'editor' && currentBase && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
          {/* Date Picker Column */}
          <aside className="rounded-3xl border border-white/[0.09] bg-[#101517] p-4">
            <label htmlFor="admin-month-select" className="text-xs font-semibold text-white/70">
              Choisir un mois (2027)
            </label>
            <select
              id="admin-month-select"
              value={monthFilter}
              onChange={(e) => {
                const m = Number(e.target.value);
                setMonthFilter(m);
                const first = baseEntries.find((entry) => entry.month === m);
                if (first) setSelectedDate(first.date);
              }}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
            >
              {[
                'Janvier (Psaumes 32–62)',
                'Février (Psaumes 63–90)',
                'Mars (Psaumes 91–121)',
                'Avril (Psaumes 122–150)',
                'Mai (Paul)',
                'Juin (Paul)',
                'Juillet (Paul)',
                'Août (Paul)',
                'Septembre (Paul)',
                'Octobre (Proverbes 1–31)',
                'Novembre (Jésus)',
                'Décembre (Noël)',
              ].map((label, idx) => (
                <option key={label} value={idx + 1}>
                  {label} 2027
                </option>
              ))}
            </select>

            <div className="mt-4 max-h-[540px] space-y-1.5 overflow-y-auto pr-1">
              {monthEntries.map((entry) => {
                const active = entry.date === selectedDate;
                const isPub = Boolean(publishedOverrides[entry.date]?.reflection?.trim());
                const hasDraft = drafts[entry.date]?.status === 'draft';
                return (
                  <button
                    key={entry.date}
                    type="button"
                    onClick={() => {
                      setSelectedDate(entry.date);
                      setFeedback(null);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-emerald-400/60 bg-emerald-500/15 text-white'
                        : 'border-white/[0.06] bg-white/[0.02] text-white/75 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">{entry.shortDate} · {entry.reference}</p>
                      <p className="truncate text-[11px] text-white/55">{entry.title}</p>
                    </div>
                    <span className="shrink-0 text-[10px] font-semibold">
                      {hasDraft ? (
                        <span className="text-amber-300">Brouillon</span>
                      ) : isPub ? (
                        <span className="text-emerald-300">Publié</span>
                      ) : (
                        <span className="text-white/35">À rédiger</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Form Column */}
          <div className="rounded-3xl border border-white/[0.09] bg-[#101517] p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <p className="text-xs font-medium text-white/55">
                  {currentBase.displayDate} · {SECTION_LABELS[currentBase.section]}
                </p>
                <h2 className="font-display mt-1 text-3xl font-extrabold text-white">
                  Modifier la méditation
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium">
                {currentHasDraft && (
                  <span className="inline-flex items-center gap-1.5 text-amber-300">
                    <Lock className="h-3.5 w-3.5" /> Brouillon privé actif
                  </span>
                )}
                {currentIsPublished && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <Globe className="h-3.5 w-3.5" /> Personnalisé en ligne
                  </span>
                )}
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="adm-title" className="text-xs font-semibold text-white/75">
                  Titre (visible au public après publication)
                </label>
                <input
                  id="adm-title"
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.titleMax}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="adm-ref" className="text-xs font-semibold text-white/75">
                  Référence biblique
                </label>
                <input
                  id="adm-ref"
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.referenceMax}
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="adm-verse" className="text-xs font-semibold text-white/75">
                  Verset(s) choisi(s) par l’administrateur (1 ou plusieurs versets)
                </label>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-white/45 tabular-nums">
                    {verse.length} / {BLUEPRINT_LIMITS.verseMax}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setVerse((prev) => {
                        const base = prev.trimEnd();
                        const addition = base.length > 0 ? '\n' : '';
                        if (base.length + addition.length >= BLUEPRINT_LIMITS.verseMax) return prev;
                        return base + addition;
                      });
                      const el = document.getElementById('adm-verse');
                      if (el) el.focus();
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200 transition hover:bg-emerald-500/20 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    Ajouter un verset
                  </button>
                </div>
              </div>
              <p className="mt-1 text-[11px] text-white/45">
                Placez chaque verset sur une nouvelle ligne et indiquez toutes les références choisies (ex. : Psaume 32:1, 8 ou Psaume 37:4-5).
              </p>
              <textarea
                id="adm-verse"
                rows={4}
                maxLength={BLUEPRINT_LIMITS.verseMax}
                value={verse}
                onChange={(e) => setVerse(e.target.value)}
                placeholder="Premier verset choisi…&#10;Deuxième verset (optionnel)…"
                className="mt-2 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white leading-relaxed placeholder:text-white/30 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <label htmlFor="adm-prayer" className="text-xs font-semibold text-white/75">
                Prière du matin
              </label>
              <textarea
                id="adm-prayer"
                rows={3}
                maxLength={BLUEPRINT_LIMITS.prayerMax}
                value={prayer}
                onChange={(e) => setPrayer(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white leading-relaxed focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.04] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="adm-reflection"
                  className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Méditation de l’administrateur (après le verset et la prière)</span>
                </label>
                <span className="text-[11px] text-white/45 tabular-nums">
                  {reflection.length} / {BLUEPRINT_LIMITS.reflectionMax}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-white/50">
                Seul votre compte administrateur peut rédiger et publier ce texte. Tant qu’il reste vide, les utilisateurs verront le verset et la prière sans méditation.
              </p>
              <textarea
                id="adm-reflection"
                rows={5}
                maxLength={BLUEPRINT_LIMITS.reflectionMax}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Rédigez vous-même la méditation qui s’affichera après le verset et la prière…"
                className="mt-2 w-full rounded-xl border border-emerald-300/25 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white leading-relaxed placeholder:text-white/30 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="adm-theme" className="text-xs font-semibold text-white/75">
                  Thème
                </label>
                <select
                  id="adm-theme"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as ThemeId)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                >
                  {THEMES.map((t) => (
                    <option key={t} value={t}>
                      {THEME_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="adm-palette" className="text-xs font-semibold text-white/75">
                  Couleur d’affiche
                </label>
                <select
                  id="adm-palette"
                  value={palette}
                  onChange={(e) => setPalette(e.target.value as ColorPaletteKey)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                >
                  {PALETTES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="adm-emblem" className="text-xs font-semibold text-white/75">
                  Emblème
                </label>
                <select
                  id="adm-emblem"
                  value={emblem}
                  onChange={(e) => setEmblem(e.target.value as EmblemKind)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                >
                  {EMBLEMS.map((em) => (
                    <option key={em} value={em}>
                      {em}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Private Internal Note */}
            <div className="mt-5 rounded-2xl border border-amber-400/20 bg-amber-500/[0.05] p-4">
              <label
                htmlFor="adm-internal-note"
                className="flex items-center gap-2 text-xs font-semibold text-amber-200"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Note éditoriale privée (jamais affichée aux utilisateurs)</span>
              </label>
              <textarea
                id="adm-internal-note"
                rows={2}
                maxLength={BLUEPRINT_LIMITS.internalNoteMax}
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                placeholder="Ex. : à relire avant diffusion, idée de partage pour le groupe…"
                className="mt-2 w-full rounded-xl border border-amber-300/20 bg-[#0b0f11] px-3.5 py-2 text-sm text-white placeholder:text-white/35 focus:border-amber-300 focus:outline-none"
              />
            </div>

            {/* Action buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={handleSaveDraft}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-5 py-2 text-sm font-medium text-white transition hover:bg-white/[0.14] cursor-pointer disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>Enregistrer en brouillon privé</span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={handlePublish}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-emerald-400 px-5 py-2 text-sm font-semibold text-[#0a0d0e] transition hover:bg-emerald-300 cursor-pointer disabled:opacity-50"
              >
                <Globe className="h-4 w-4" />
                <span>Publier pour tous</span>
              </button>

              {currentIsPublished && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={requestUnpublish}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-rose-400/35 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-200 transition hover:bg-rose-500/20 cursor-pointer disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Retirer la publication</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Global Public Announcement & Featured Override */}
      {activeTab === 'announcement' && (
        <div className="mt-6 max-w-2xl rounded-3xl border border-white/[0.09] bg-[#101517] p-6 sm:p-7">
          <h2 className="font-display text-3xl font-extrabold text-white">
            Message & mise en avant publics
          </h2>
          <p className="mt-1 text-sm text-white/60">
            Ce bandeau s’affiche sur l’accueil de tous les utilisateurs dès que vous renseignez un titre.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="pub-ann-title" className="text-xs font-semibold text-white/75">
                Titre de l’annonce (laisser vide pour masquer)
              </label>
              <input
                id="pub-ann-title"
                type="text"
                maxLength={BLUEPRINT_LIMITS.announcementTitleMax}
                value={announcementTitle}
                onChange={(e) => setAnnouncementTitle(e.target.value)}
                placeholder="Ex. : Semaine spéciale Psaumes 32 à 150"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pub-ann-body" className="text-xs font-semibold text-white/75">
                Message court
              </label>
              <textarea
                id="pub-ann-body"
                rows={3}
                maxLength={BLUEPRINT_LIMITS.announcementBodyMax}
                value={announcementBody}
                onChange={(e) => setAnnouncementBody(e.target.value)}
                placeholder="Un mot d’encouragement pour la communauté…"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pub-featured-date" className="text-xs font-semibold text-white/75">
                  Jour mis à la une (optionnel)
                </label>
                <input
                  id="pub-featured-date"
                  type="date"
                  min="2027-01-01"
                  max="2027-12-31"
                  value={featuredDateOverride}
                  onChange={(e) => setFeaturedDateOverride(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="pub-default-time" className="text-xs font-semibold text-white/75">
                  Heure de rappel par défaut
                </label>
                <input
                  id="pub-default-time"
                  type="time"
                  value={settingsReminderTime}
                  onChange={(e) => setSettingsReminderTime(e.target.value || '07:00')}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white tabular-nums focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleSavePublicSettings}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-emerald-400 px-5 py-2 text-sm font-semibold text-[#0a0d0e] transition hover:bg-emerald-300 cursor-pointer disabled:opacity-50"
              >
                <Globe className="h-4 w-4" />
                <span>Publier les réglages publics</span>
              </button>
              {announcementTitle && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setAnnouncementTitle('');
                    setAnnouncementBody('');
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-sm text-white/80 transition hover:bg-white/[0.12] cursor-pointer"
                >
                  Effacer l’annonce
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Private Admin Notes & Google Calendar Batch Push */}
      {activeTab === 'notes_agenda' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Google Agenda Push Studio */}
          <div className="rounded-3xl border border-emerald-400/20 bg-[#0d1413] p-6 sm:p-7">
            <h2 className="font-display text-3xl font-extrabold text-white">
              Push vers Google Agenda
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-white/65">
              Ajoutez directement les versets bibliques du jour (avec référence, texte complet, prière et alerte push à l’heure choisie) dans votre agenda Google.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="push-start-date" className="text-xs font-semibold text-white/75">
                  Date de départ
                </label>
                <input
                  id="push-start-date"
                  type="date"
                  min="2027-01-01"
                  max="2027-12-31"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="push-time" className="text-xs font-semibold text-white/75">
                  Heure du rappel push
                </label>
                <input
                  id="push-time"
                  type="time"
                  value={pushTime}
                  onChange={(e) => setPushTime(e.target.value || '07:00')}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white tabular-nums focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPushCount(1)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                  pushCount === 1
                    ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200'
                    : 'border-white/15 text-white/65 hover:text-white'
                }`}
              >
                Ce jour uniquement (1)
              </button>
              <button
                type="button"
                onClick={() => setPushCount(7)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                  pushCount === 7
                    ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200'
                    : 'border-white/15 text-white/65 hover:text-white'
                }`}
              >
                Les 7 prochains jours
              </button>
            </div>

            {!accessToken ? (
              <div className="mt-5 space-y-2.5">
                <p className="text-xs text-amber-200">
                  Autorisez Google Agenda pour activer l’envoi direct des versets.
                </p>
                <GoogleSignInButton
                  label="Autoriser Google Agenda"
                  disabled={busy}
                  onClick={() => void onRequestGoogleAuth(true)}
                />
              </div>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={requestBatchPushCalendar}
                className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#0a0d0e] transition hover:bg-emerald-300 cursor-pointer disabled:opacity-50"
              >
                <CalendarPlus className="h-4 w-4" />
                <span>
                  {pushProgress ||
                    `Envoyer ${pushCount === 1 ? 'ce verset' : 'ces 7 versets'} vers Google Agenda`}
                </span>
              </button>
            )}
          </div>

          {/* Private Admin Notes */}
          <div className="rounded-3xl border border-white/[0.09] bg-[#101517] p-6 sm:p-7">
            <h2 className="font-display text-3xl font-extrabold text-white">
              Carnet privé administrateur
            </h2>
            <p className="mt-1 text-sm text-white/60">
              Notes de préparation invisibles aux autres utilisateurs.
            </p>

            <div className="mt-4 space-y-3">
              <input
                type="text"
                maxLength={BLUEPRINT_LIMITS.adminNoteTitleMax}
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder="Titre de la note"
                className="w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-emerald-400 focus:outline-none"
              />
              <textarea
                rows={3}
                maxLength={BLUEPRINT_LIMITS.adminNoteContentMax}
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                placeholder="Idées de méditation, rappels pour le mois prochain…"
                className="w-full rounded-xl border border-white/15 bg-[#0b0f11] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-emerald-400 focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <select
                  value={newNoteCategory}
                  onChange={(e) => setNewNoteCategory(e.target.value as AdminNoteCategory)}
                  className="rounded-full border border-white/15 bg-[#0b0f11] px-3.5 py-2 text-xs text-white focus:border-emerald-400 focus:outline-none"
                >
                  <option value="editorial">Éditorial</option>
                  <option value="calendrier">Google Agenda</option>
                  <option value="communaute">Communauté</option>
                </select>
                <button
                  type="button"
                  disabled={busy || !newNoteTitle.trim() || !newNoteContent.trim()}
                  onClick={handleAddAdminNote}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#0a0d0e] transition hover:bg-white/90 cursor-pointer disabled:opacity-45"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Ajouter</span>
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {adminNotes.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-white/10 p-5 text-center text-xs text-white/45">
                  Aucune note privée enregistrée pour le moment.
                </p>
              ) : (
                adminNotes.map((note) => (
                  <div
                    key={note.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#0b0f11] p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">{note.title}</p>
                      <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-white/65">
                        {note.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Supprimer ${note.title}`}
                      onClick={() => requestDeleteNote(note)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/55 transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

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
