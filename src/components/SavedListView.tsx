import { Heart, Shuffle } from 'lucide-react';
import { MEDITATIONS_2027 } from '../data/meditations2027';
import type { MeditationEntry } from '../types/meditation';
import { MeditationCard } from './MeditationCard';

interface SavedListViewProps {
  entries?: MeditationEntry[];
  savedDates: string[];
  readSet: Set<string>;
  onSelect: (entry: MeditationEntry) => void;
  onToggleSave?: (date: string) => void;
  onRandomPick: () => void;
}

export function SavedListView({
  entries = MEDITATIONS_2027,
  savedDates,
  readSet,
  onSelect,
  onToggleSave,
  onRandomPick,
}: SavedListViewProps) {
  const savedSet = new Set(savedDates);
  const byDate = new Map(entries.map((e) => [e.date, e]));
  const items = savedDates
    .map((date) => byDate.get(date))
    .filter((entry): entry is MeditationEntry => Boolean(entry))
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.06em] text-white/55 tabular-nums">
            {items.length} favori{items.length > 1 ? 's' : ''} enregistré{items.length > 1 ? 's' : ''}
          </p>
          <h1 className="font-display mt-1 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Mes favoris
          </h1>
        </div>
        <button
          type="button"
          onClick={onRandomPick}
          className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white transition hover:bg-white/[0.14] sm:self-auto cursor-pointer"
        >
          <Shuffle className="h-4 w-4" />
          <span>Choisis pour moi</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-white/[0.08] bg-[#111618] px-6 py-14 text-center">
          <Heart className="mx-auto h-7 w-7 text-rose-400/70" />
          <h2 className="mt-3 text-lg font-semibold text-white">Aucun favori pour l’instant</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-white/55">
            Touchez le bouton cœur sur un verset pour retrouver vos favoris à portée de main tout au long de 2027.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {items.map((entry) => (
            <MeditationCard
              key={entry.date}
              entry={entry}
              isRead={readSet.has(entry.date)}
              isSaved={savedSet.has(entry.date)}
              onSelect={onSelect}
              onToggleSave={onToggleSave}
              size="grid"
            />
          ))}
        </div>
      )}
    </div>
  );
}
