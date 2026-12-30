import { BookOpen, PenLine } from 'lucide-react';
import { MEDITATIONS_2027, SECTION_LABELS } from '../data/meditations2027';
import type { MeditationEntry, SectionId } from '../types/meditation';
import { calculateLongestStreak } from '../utils/dateUtils';

interface JournalViewProps {
  entries?: MeditationEntry[];
  readDates: string[];
  notes: Record<string, string>;
  onSelect: (entry: MeditationEntry) => void;
}

const SECTION_LIST: SectionId[] = [
  'psaumes_32_150',
  'epitres_paul',
  'proverbes',
  'nouveau_testament',
];

const SECTION_PERIODS: Record<SectionId, string> = {
  psaumes_32_150: '1er janv. – 30 avr. · 1 ou plusieurs versets choisis par jour',
  epitres_paul: '1er mai – 30 sept. · Romains à Philémon',
  proverbes: '1er – 31 oct. · Chapitres 1 à 31',
  nouveau_testament: '1er nov. – 31 déc. · Miracles et naissance de Jésus',
};

export function JournalView({
  entries = MEDITATIONS_2027,
  readDates,
  notes,
  onSelect,
}: JournalViewProps) {
  const readSet = new Set(readDates);
  const longestStreak = calculateLongestStreak(readDates);
  const byDate = new Map(entries.map((e) => [e.date, e]));
  const noteEntries = Object.entries(notes)
    .filter(([, text]) => text.trim().length > 0)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, text]) => ({
      entry: byDate.get(date),
      text,
    }))
    .filter((x): x is { entry: MeditationEntry; text: string } => Boolean(x.entry));

  const overallPercent = Math.round((readDates.length / entries.length) * 100);

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-medium tracking-[0.06em] text-white/55">
          Votre parcours personnel 2027
        </p>
        <h1 className="font-display mt-1 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Journal & progression
        </h1>
      </div>

      {/* Simple clean metric strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.09] bg-[#111618] p-5">
          <p className="text-xs text-white/55">Jours médités</p>
          <p className="font-display mt-1.5 text-4xl font-extrabold text-white tabular-nums">
            {readDates.length}
            <span className="ml-1 text-lg font-medium text-white/45">/ 365</span>
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.09] bg-[#111618] p-5">
          <p className="text-xs text-white/55">Avancement annuel</p>
          <p className="font-display mt-1.5 text-4xl font-extrabold text-emerald-300 tabular-nums">
            {overallPercent}%
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.09] bg-[#111618] p-5">
          <p className="text-xs text-white/55">Meilleure série</p>
          <p className="font-display mt-1.5 text-4xl font-extrabold text-white tabular-nums">
            {longestStreak}
            <span className="ml-1.5 text-base font-medium text-white/45">
              jour{longestStreak > 1 ? 's' : ''}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.09] bg-[#111618] p-5">
          <p className="text-xs text-white/55">Notes écrites</p>
          <p className="font-display mt-1.5 text-4xl font-extrabold text-white tabular-nums">
            {noteEntries.length}
          </p>
        </div>
      </div>

      {/* Section breakdown */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-white">Progression par saison biblique</h2>
        <div className="mt-4 divide-y divide-white/[0.08] rounded-2xl border border-white/[0.09] bg-[#111618]">
          {SECTION_LIST.map((sec) => {
            const items = entries.filter((e) => e.section === sec);
            const done = items.filter((i) => readSet.has(i.date)).length;
            const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
            return (
              <div key={sec} className="p-4 sm:px-6 sm:py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <div>
                    <span className="font-medium text-white">{SECTION_LABELS[sec]}</span>
                    <span className="ml-2 text-xs text-white/45">{SECTION_PERIODS[sec]}</span>
                  </div>
                  <span className="text-white/65 tabular-nums">
                    {done} / {items.length} jours ({pct}%)
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved journal notes */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-white">Mes notes de méditation</h2>
        {noteEntries.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-white/[0.08] bg-[#111618] px-6 py-12 text-center">
            <PenLine className="mx-auto h-7 w-7 text-white/35" />
            <p className="mt-3 text-base font-medium text-white">Aucune note enregistrée</p>
            <p className="mt-1 text-sm text-white/55">
              Ouvrez n’importe quelle méditation pour écrire ce que Dieu dépose sur votre cœur.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {noteEntries.map(({ entry, text }) => (
              <button
                key={entry.date}
                type="button"
                onClick={() => onSelect(entry)}
                className="flex flex-col items-start rounded-2xl border border-white/[0.09] bg-[#111618] p-5 text-left transition hover:border-white/25 hover:bg-[#161c1f] cursor-pointer"
              >
                <div className="flex w-full items-center justify-between gap-3 text-xs text-white/55 tabular-nums">
                  <span>{entry.displayDate}</span>
                  <span>{entry.reference}</span>
                </div>
                <h3 className="font-display mt-2 text-2xl font-bold text-white">{entry.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/80 whitespace-pre-wrap line-clamp-4">
                  {text}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <BookOpen className="h-3.5 w-3.5" />
                  Relire la méditation
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
