import { MEDITATIONS_2027, THEME_LABELS } from '../data/meditations2027';
import type { MeditationEntry, ThemeId } from '../types/meditation';
import { MeditationCarousel } from './MeditationCarousel';

interface ThemesViewProps {
  entries?: MeditationEntry[];
  readSet: Set<string>;
  savedSet: Set<string>;
  onSelect: (entry: MeditationEntry) => void;
}

const THEME_ORDER: ThemeId[] = [
  'paix',
  'esperance',
  'amour',
  'sagesse',
  'foi',
  'force',
  'gratitude',
  'pardon',
  'priere',
  'lumiere',
];

export function ThemesView({
  entries = MEDITATIONS_2027,
  readSet,
  savedSet,
  onSelect,
}: ThemesViewProps) {
  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-medium tracking-[0.06em] text-white/55">
          Parcourir selon le besoin du cœur
        </p>
        <h1 className="font-display mt-1 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Thèmes bibliques
        </h1>
      </div>

      <div className="mt-8 space-y-10">
        {THEME_ORDER.map((themeId) => {
          const items = entries.filter((e) => e.theme === themeId);
          if (items.length === 0) return null;
          return (
            <MeditationCarousel
              key={themeId}
              title={THEME_LABELS[themeId]}
              subtitle={`${items.length} méditations`}
              entries={items.slice(0, 18)}
              readSet={readSet}
              savedSet={savedSet}
              onSelect={onSelect}
            />
          );
        })}
      </div>
    </div>
  );
}
