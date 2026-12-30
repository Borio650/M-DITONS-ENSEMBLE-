import { Check } from 'lucide-react';
import { useState } from 'react';
import {
  MEDITATIONS_2027,
  MONTH_NAMES_FR,
  SECTION_DESCRIPTIONS,
  SECTION_LABELS,
} from '../data/meditations2027';
import type { MeditationEntry } from '../types/meditation';
import { getMonthLeadingEmptyDays } from '../utils/dateUtils';

interface CalendarViewProps {
  entries?: MeditationEntry[];
  initialMonth: number;
  featuredDate: string;
  readSet: Set<string>;
  savedSet: Set<string>;
  onSelect: (entry: MeditationEntry) => void;
}

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export function CalendarView({
  entries = MEDITATIONS_2027,
  initialMonth,
  featuredDate,
  readSet,
  savedSet,
  onSelect,
}: CalendarViewProps) {
  const [selectedMonth, setSelectedMonth] = useState<number>(initialMonth);
  const monthEntries = entries.filter((e) => e.month === selectedMonth);
  const leadingEmpty = getMonthLeadingEmptyDays(selectedMonth, 2027);
  const primarySection = monthEntries[0]?.section;
  const readInMonth = monthEntries.filter((e) => readSet.has(e.date)).length;
  const totalReadYear = entries.filter((e) => readSet.has(e.date)).length;

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.06em] text-white/55 tabular-nums">
            Plan de lecture 2027 · {totalReadYear} / 365 jours lus
          </p>
          <h1 className="font-display mt-1 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Calendrier 2027
          </h1>
        </div>
        <p className="max-w-md text-sm text-white/65">
          1er janv.–30 avr. : Psaumes 32–150 (1 ou plusieurs versets/jour) · Mai–sept. : Épîtres de Paul · Oct. : Proverbes 1–31 · Nov.–déc. : Vie de Jésus.
        </p>
      </div>

      {/* 12-Month segmented selector */}
      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2">
        {MONTH_NAMES_FR.map((name, idx) => {
          const m = idx + 1;
          const active = selectedMonth === m;
          const mEntries = entries.filter((e) => e.month === m);
          const mRead = mEntries.filter((e) => readSet.has(e.date)).length;
          return (
            <button
              key={name}
              type="button"
              onClick={() => setSelectedMonth(m)}
              className={`inline-flex min-h-[40px] flex-col items-start rounded-xl border px-3.5 py-2 text-left transition whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-white bg-white text-[#0a0d0e]'
                  : 'border-white/[0.1] bg-[#111618] text-white/80 hover:border-white/25 hover:text-white'
              }`}
            >
              <span className="text-xs font-semibold">{name}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  active ? 'text-[#0a0d0e]/70' : 'text-white/45'
                }`}
              >
                {mRead}/{mEntries.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active month summary */}
      <div className="mt-6 flex flex-col gap-2 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold text-white">
            {MONTH_NAMES_FR[selectedMonth - 1]} 2027
          </h2>
          {primarySection && (
            <p className="mt-1 text-sm text-white/65">
              {SECTION_LABELS[primarySection]} — {SECTION_DESCRIPTIONS[primarySection]}
            </p>
          )}
        </div>
        <div className="text-sm font-medium text-emerald-300 tabular-nums whitespace-nowrap">
          {readInMonth} / {monthEntries.length} lus ce mois
        </div>
      </div>

      {/* Calendar grid */}
      <div className="mt-6 hidden grid-cols-7 gap-2 text-center text-xs font-medium text-white/45 md:grid">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="pb-1">
            {wd}
          </div>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-7">
        {Array.from({ length: leadingEmpty }).map((_, idx) => (
          <div key={`empty-${idx}`} className="hidden md:block" />
        ))}

        {monthEntries.map((entry) => {
          const isRead = readSet.has(entry.date);
          const isSaved = savedSet.has(entry.date);
          const isFeatured = entry.date === featuredDate;
          const shortRef = entry.psalmRange && entry.psalmRange.length > 1
            ? `Ps. ${entry.psalmRange[0]}–${entry.psalmRange[entry.psalmRange.length - 1]}`
            : entry.reference;

          return (
            <button
              key={entry.date}
              type="button"
              onClick={() => onSelect(entry)}
              className={`group flex min-h-[96px] flex-col justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
                isFeatured
                  ? 'border-emerald-400/70 bg-emerald-500/[0.12] hover:bg-emerald-500/[0.18]'
                  : isRead
                    ? 'border-white/[0.14] bg-[#131d1a] hover:border-emerald-400/45'
                    : 'border-white/[0.08] bg-[#111618] hover:border-white/25 hover:bg-[#171e21]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xl font-bold leading-none text-white tabular-nums">
                  {entry.dayOfMonth}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium">
                  {isRead && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-300">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                  {!isRead && isSaved && <span className="text-amber-300">Liste</span>}
                </span>
              </div>

              <div className="mt-2">
                <p className="text-[11px] font-semibold text-white/85 truncate">{shortRef}</p>
                <p className="mt-0.5 text-[11px] text-white/55 line-clamp-1 group-hover:text-white/75">
                  {entry.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
