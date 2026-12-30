import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import type { MeditationEntry } from '../types/meditation';
import { MeditationCard } from './MeditationCard';

interface MeditationCarouselProps {
  title: string;
  subtitle?: string;
  entries: MeditationEntry[];
  readSet: Set<string>;
  savedSet: Set<string>;
  onSelect: (entry: MeditationEntry) => void;
  onToggleSave?: (date: string) => void;
  onSeeAll?: () => void;
}

export function MeditationCarousel({
  title,
  subtitle,
  entries,
  readSet,
  savedSet,
  onSelect,
  onToggleSave,
  onSeeAll,
}: MeditationCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: 'prev' | 'next') => {
    const node = scrollerRef.current;
    if (!node) return;
    const step = Math.max(260, node.clientWidth * 0.72);
    node.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <section className="relative">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">
            {title}
          </h2>
          {subtitle && (
            <span className="text-xs text-white/55 sm:text-sm tabular-nums">{subtitle}</span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="mr-1 text-xs font-medium text-white/65 underline-offset-4 transition hover:text-white hover:underline whitespace-nowrap cursor-pointer sm:text-sm"
            >
              Tout voir
            </button>
          )}
          <button
            type="button"
            aria-label={`Défiler ${title} vers la gauche`}
            onClick={() => scrollByAmount('prev')}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/80 transition hover:bg-white/[0.12] hover:text-white sm:flex cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`Défiler ${title} vers la droite`}
            onClick={() => scrollByAmount('next')}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/80 transition hover:bg-white/[0.12] hover:text-white sm:flex cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:-mx-0 sm:px-0"
      >
        {entries.map((entry) => (
          <MeditationCard
            key={entry.date}
            entry={entry}
            isRead={readSet.has(entry.date)}
            isSaved={savedSet.has(entry.date)}
            onSelect={onSelect}
            onToggleSave={onToggleSave}
          />
        ))}
      </div>
    </section>
  );
}
