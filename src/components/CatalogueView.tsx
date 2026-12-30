import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MEDITATIONS_2027, SECTION_LABELS, THEME_LABELS } from '../data/meditations2027';
import type { MeditationEntry, SectionId, ThemeId } from '../types/meditation';
import { filterMeditations } from '../utils/dateUtils';
import { MeditationCard } from './MeditationCard';

interface CatalogueViewProps {
  entries?: MeditationEntry[];
  initialSection?: SectionId | 'all';
  readSet: Set<string>;
  savedSet: Set<string>;
  onSelect: (entry: MeditationEntry) => void;
  onToggleSave?: (date: string) => void;
}

const SECTION_OPTIONS: Array<{ id: SectionId | 'all'; label: string }> = [
  { id: 'all', label: 'Toute l’année' },
  { id: 'psaumes_32_150', label: 'Psaumes 32–150' },
  { id: 'epitres_paul', label: 'Épîtres de Paul' },
  { id: 'proverbes', label: 'Proverbes' },
  { id: 'nouveau_testament', label: 'Vie de Jésus' },
];

export function CatalogueView({
  entries = MEDITATIONS_2027,
  initialSection = 'all',
  readSet,
  savedSet,
  onSelect,
  onToggleSave,
}: CatalogueViewProps) {
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<SectionId | 'all'>(initialSection);
  const [theme, setTheme] = useState<ThemeId | 'all'>('all');
  const [status, setStatus] = useState<'all' | 'read' | 'saved'>('all');
  const [limit, setLimit] = useState(48);

  const filtered = useMemo(
    () =>
      filterMeditations(entries, {
        query,
        section,
        theme,
        onlyRead: status === 'read',
        onlySaved: status === 'saved',
        readDates: readSet,
        savedDates: savedSet,
      }),
    [entries, query, section, theme, status, readSet, savedSet],
  );

  const visible = filtered.slice(0, limit);

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.06em] text-white/55 tabular-nums">
            Catalogue biblique 2027 · {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
          </p>
          <h1 className="font-display mt-1 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Les 365 méditations
          </h1>
        </div>
        {(section !== 'all' || theme !== 'all' || status !== 'all' || query) && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSection('all');
              setTheme('all');
              setStatus('all');
              setLimit(48);
            }}
            className="self-start text-xs font-medium text-emerald-300 underline-offset-4 hover:underline sm:self-auto cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        )}
      </div>

      {/* Search + filter bar */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
          <label htmlFor="catalogue-search" className="sr-only">
            Rechercher un verset, un livre ou un mot-clé
          </label>
          <input
            id="catalogue-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(48);
            }}
            placeholder="Rechercher un livre, un verset, un mot (ex. Psaume 23, Proverbes 3, amour…)"
            className="h-11 w-full rounded-full border border-white/[0.12] bg-[#111618] pl-10 pr-10 text-sm text-white placeholder:text-white/40 focus:border-emerald-400/70 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Effacer la recherche"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/50 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="theme-select" className="sr-only">
            Filtrer par thème
          </label>
          <select
            id="theme-select"
            value={theme}
            onChange={(e) => {
              setTheme(e.target.value as ThemeId | 'all');
              setLimit(48);
            }}
            className="h-11 rounded-full border border-white/[0.12] bg-[#111618] px-4 text-sm text-white focus:border-emerald-400/70 focus:outline-none cursor-pointer"
          >
            <option value="all">Tous les thèmes</option>
            {Object.entries(THEME_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>

          <label htmlFor="status-select" className="sr-only">
            Filtrer par progression
          </label>
          <select
            id="status-select"
            value={status}
            onChange={(e) => setStatus(e.target.value as 'all' | 'read' | 'saved')}
            className="h-11 rounded-full border border-white/[0.12] bg-[#111618] px-4 text-sm text-white focus:border-emerald-400/70 focus:outline-none cursor-pointer"
          >
            <option value="all">Tous les jours</option>
            <option value="read">Déjà lus</option>
            <option value="saved">Mes favoris</option>
          </select>
        </div>
      </div>

      {/* Section segmented buttons */}
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {SECTION_OPTIONS.map((opt) => {
          const active = section === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setSection(opt.id);
                setLimit(48);
              }}
              className={`min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-medium transition whitespace-nowrap shrink-0 cursor-pointer sm:text-sm ${
                active
                  ? 'border-white bg-white text-[#0a0d0e] font-semibold'
                  : 'border-white/[0.12] bg-[#111618] text-white/75 hover:border-white/25 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Results grid */}
      {visible.length === 0 ? (
        <div className="mt-14 rounded-2xl border border-white/[0.08] bg-[#111618] px-6 py-12 text-center">
          <p className="text-base font-medium text-white">Aucune méditation trouvée</p>
          <p className="mt-1 text-sm text-white/55">
            Essayez un autre mot-clé ou réinitialisez les filtres ({SECTION_LABELS.psaumes_32_150}, Proverbes, Romains…).
          </p>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {visible.map((entry) => (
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

          {filtered.length > visible.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setLimit((prev) => prev + 60)}
                className="rounded-full border border-white/15 bg-white/[0.06] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.14] cursor-pointer"
              >
                Afficher plus ({filtered.length - visible.length} restants)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
