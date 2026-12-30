import { Check, Heart } from 'lucide-react';
import { PALETTE_STYLES } from '../data/meditations2027';
import type { MeditationEntry } from '../types/meditation';
import { ArtworkEmblem } from './ArtworkEmblem';

interface MeditationCardProps {
  entry: MeditationEntry;
  isRead: boolean;
  isSaved: boolean;
  onSelect: (entry: MeditationEntry) => void;
  onToggleSave?: (date: string) => void;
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
  onToggleSave,
  size = 'carousel',
}: MeditationCardProps) {
  const palette = PALETTE_STYLES[entry.palette];
  const shortRef = entry.psalmRange && entry.psalmRange.length > 1
    ? `Ps. ${entry.psalmRange[0]}–${entry.psalmRange[entry.psalmRange.length - 1]}`
    : entry.reference;

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-white/[0.1] transition-transform duration-200 hover:-translate-y-1 hover:border-white/25 ${
        size === 'carousel'
          ? 'aspect-[3/4.2] w-[205px] shrink-0 sm:w-[222px]'
          : 'aspect-[3/4.1] w-full'
      }`}
      style={{
        background: palette.cardGradient,
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
      }}
    >
      <button
        type="button"
        onClick={() => onSelect(entry)}
        aria-label={`${entry.title}, ${entry.reference}, ${entry.displayDate}. Ouvrir la méditation`}
        className="flex h-full w-full flex-col justify-between p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400 cursor-pointer"
      >
        {/* Top quiet row */}
        <div className="relative z-10 flex items-center justify-between gap-2 pr-8 text-[11px] font-medium tracking-wide text-white/80">
          <span className="truncate">{getKindLabel(entry)}</span>
          {isRead && (
            <span className="inline-flex shrink-0 items-center gap-0.5 tabular-nums text-emerald-200">
              <Check className="h-3 w-3" />
              Lu
            </span>
          )}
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
      </button>

      {/* Independent Heart favorite toggle */}
      {onToggleSave && (
        <button
          type="button"
          aria-pressed={isSaved}
          aria-label={isSaved ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          title={isSaved ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(entry.date);
          }}
          className={`absolute right-2.5 top-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition cursor-pointer ${
            isSaved
              ? 'border-rose-300/60 bg-rose-500/25 text-rose-300 hover:bg-rose-500/35'
              : 'border-white/15 bg-black/30 text-white/75 hover:border-rose-300/45 hover:bg-black/50 hover:text-rose-200'
          }`}
        >
          <Heart className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      )}

      {/* Subtle bottom vignette for crisp legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/20 to-transparent"
      />
    </div>
  );
}
