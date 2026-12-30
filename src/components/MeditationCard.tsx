import { Check } from 'lucide-react';
import { PALETTE_STYLES } from '../data/meditations2027';
import type { MeditationEntry } from '../types/meditation';
import { ArtworkEmblem } from './ArtworkEmblem';

interface MeditationCardProps {
  entry: MeditationEntry;
  isRead: boolean;
  isSaved: boolean;
  onSelect: (entry: MeditationEntry) => void;
  size?: 'carousel' | 'grid';
}

function getKindLabel(entry: MeditationEntry): string {
  switch (entry.section) {
    case 'psaumes_32_150':
      return 'Psaume';
    case 'epitres_paul':
      return 'Épître';
    case 'proverbes':
      return 'Proverbe';
    case 'nouveau_testament':
      return entry.month === 12 ? 'Noël' : 'Évangile';
  }
}

export function MeditationCard({
  entry,
  isRead,
  isSaved,
  onSelect,
  size = 'carousel',
}: MeditationCardProps) {
  const palette = PALETTE_STYLES[entry.palette];
  const shortRef = entry.psalmRange && entry.psalmRange.length > 1
    ? `Ps. ${entry.psalmRange[0]}–${entry.psalmRange[entry.psalmRange.length - 1]}`
    : entry.reference;

  return (
    <button
      type="button"
      onClick={() => onSelect(entry)}
      aria-label={`${entry.title}, ${entry.reference}, ${entry.displayDate}. Ouvrir la méditation`}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.1] p-4 text-left transition-transform duration-200 hover:-translate-y-1 hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer ${
        size === 'carousel'
          ? 'aspect-[3/4.2] w-[205px] shrink-0 sm:w-[222px]'
          : 'aspect-[3/4.1] w-full'
      }`}
      style={{
        background: palette.cardGradient,
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
      }}
    >
      {/* Top quiet row */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-medium tracking-wide text-white/80">
        <span className="truncate">{getKindLabel(entry)}</span>
        <span className="inline-flex items-center gap-1 shrink-0 tabular-nums text-white/75">
          {isRead && (
            <span className="inline-flex items-center gap-0.5 text-emerald-200">
              <Check className="h-3 w-3" />
              Lu
            </span>
          )}
          {!isRead && isSaved && <span className="text-amber-200">Enregistré</span>}
        </span>
      </div>

      {/* Centered iconic emblem */}
      <div className="relative z-10 flex flex-1 items-center justify-center py-2">
        <ArtworkEmblem
          emblem={entry.emblem}
          className="h-[88px] w-[88px] drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-105 sm:h-[96px] sm:w-[96px]"
        />
      </div>

      {/* Bottom bold condensed headline + quiet metadata */}
      <div className="relative z-10">
        <h3 className="font-display text-[22px] font-extrabold leading-[0.98] tracking-[-0.01em] text-white line-clamp-2 sm:text-[24px]">
          {entry.title}
        </h3>
        <div className="mt-2 flex items-center gap-1.5 text-[12px] text-white/75 truncate tabular-nums">
          <span>{entry.shortDate}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{shortRef}</span>
        </div>
      </div>

      {/* Subtle bottom vignette for crisp legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/20 to-transparent"
      />
    </button>
  );
}
