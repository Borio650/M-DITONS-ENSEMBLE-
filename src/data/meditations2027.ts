import type { ColorPaletteKey, MeditationEntry, MeditationSeed, SectionId, ThemeId } from '../types/meditation';
import { buildEpistlesMayToSep } from './epistlesData';
import { buildProverbsAndNT } from './proverbsAndGospelsData';
import { buildPsalmsJanToApr } from './psalmsData';

export const MONTH_NAMES_FR = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
] as const;

export const MONTH_SHORT_FR = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
] as const;

export const SECTION_LABELS: Record<SectionId, string> = {
  psaumes_hiver: 'Psaumes 1–31',
  psaumes_avril: 'Psaumes 32–150',
  epitres_paul: 'Épîtres de Paul',
  proverbes: 'Proverbes',
  nouveau_testament: 'Vie de Jésus',
};

export const SECTION_DESCRIPTIONS: Record<SectionId, string> = {
  psaumes_hiver: 'Janvier à mars 2027 · Louange, refuge et prières quotidiennes',
  psaumes_avril: '1er au 30 avril 2027 · Les 119 psaumes du Psaume 32 au Psaume 150',
  epitres_paul: 'Mai à septembre 2027 · Romains, Corinthiens, Galates, Éphésiens, Philippiens, Colossiens & lettres pastorales',
  proverbes: '1er au 31 octobre 2027 · Un verset de sagesse par jour, chapitres 1 à 31',
  nouveau_testament: 'Novembre & décembre 2027 · Miracles, paraboles, Avent et naissance de Jésus',
};

export const THEME_LABELS: Record<ThemeId, string> = {
  esperance: 'Espérance',
  paix: 'Paix',
  sagesse: 'Sagesse',
  amour: 'Amour',
  foi: 'Foi',
  pardon: 'Pardon',
  force: 'Force',
  gratitude: 'Gratitude',
  priere: 'Prière',
  lumiere: 'Lumière',
};

export const PALETTE_STYLES: Record<
  ColorPaletteKey,
  {
    cardGradient: string;
    heroGlow: string;
    accentText: string;
  }
> = {
  emerald: {
    cardGradient: 'linear-gradient(165deg, #0f5f49 0%, #072922 52%, #091211 100%)',
    heroGlow:
      'radial-gradient(ellipse 68% 72% at 78% 22%, rgba(16, 133, 98, 0.42) 0%, rgba(10, 74, 57, 0.24) 42%, rgba(10, 13, 14, 0) 76%)',
    accentText: 'text-emerald-300',
  },
  teal: {
    cardGradient: 'linear-gradient(165deg, #0e5866 0%, #07262d 52%, #091114 100%)',
    heroGlow:
      'radial-gradient(ellipse 68% 72% at 78% 22%, rgba(16, 128, 148, 0.42) 0%, rgba(10, 68, 82, 0.24) 42%, rgba(10, 13, 14, 0) 76%)',
    accentText: 'text-cyan-300',
  },
  indigo: {
    cardGradient: 'linear-gradient(165deg, #2d387a 0%, #15193d 54%, #0b0d17 100%)',
    heroGlow:
      'radial-gradient(ellipse 68% 72% at 78% 22%, rgba(69, 86, 191, 0.42) 0%, rgba(36, 44, 108, 0.24) 42%, rgba(10, 13, 14, 0) 76%)',
    accentText: 'text-indigo-300',
  },
  sapphire: {
    cardGradient: 'linear-gradient(165deg, #164b7c 0%, #0b243f 54%, #091018 100%)',
    heroGlow:
      'radial-gradient(ellipse 68% 72% at 78% 22%, rgba(31, 108, 179, 0.42) 0%, rgba(18, 56, 98, 0.24) 42%, rgba(10, 13, 14, 0) 76%)',
    accentText: 'text-sky-300',
  },
  plum: {
    cardGradient: 'linear-gradient(165deg, #5d215c 0%, #2a0f2b 54%, #120912 100%)',
    heroGlow:
      'radial-gradient(ellipse 68% 72% at 78% 22%, rgba(145, 49, 142, 0.4) 0%, rgba(74, 24, 72, 0.24) 42%, rgba(10, 13, 14, 0) 76%)',
    accentText: 'text-fuchsia-300',
  },
  amber: {
    cardGradient: 'linear-gradient(165deg, #9a600a 0%, #442805 54%, #140f08 100%)',
    heroGlow:
      'radial-gradient(ellipse 68% 72% at 78% 22%, rgba(202, 129, 18, 0.38) 0%, rgba(108, 66, 8, 0.22) 42%, rgba(10, 13, 14, 0) 76%)',
    accentText: 'text-amber-300',
  },
  crimson: {
    cardGradient: 'linear-gradient(165deg, #7c1c3e 0%, #380c1d 54%, #14090d 100%)',
    heroGlow:
      'radial-gradient(ellipse 68% 72% at 78% 22%, rgba(173, 41, 88, 0.42) 0%, rgba(92, 20, 46, 0.24) 42%, rgba(10, 13, 14, 0) 76%)',
    accentText: 'text-rose-300',
  },
  bronze: {
    cardGradient: 'linear-gradient(165deg, #7d4a1b 0%, #38200b 54%, #130e09 100%)',
    heroGlow:
      'radial-gradient(ellipse 68% 72% at 78% 22%, rgba(176, 108, 39, 0.4) 0%, rgba(94, 54, 18, 0.24) 42%, rgba(10, 13, 14, 0) 76%)',
    accentText: 'text-orange-200',
  },
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatFrenchDay(day: number, month: number, year = 2027): string {
  const dayStr = day === 1 ? '1er' : String(day);
  return `${dayStr} ${MONTH_NAMES_FR[month - 1].toLowerCase()} ${year}`;
}

export function formatShortFrenchDay(day: number, month: number): string {
  return `${day} ${MONTH_SHORT_FR[month - 1]}`;
}

export function buildAllMeditations2027(): MeditationEntry[] {
  const seeds: MeditationSeed[] = [
    ...buildPsalmsJanToApr(), // 120 days (Jan 1 - Apr 30)
    ...buildEpistlesMayToSep(), // 153 days (May 1 - Sep 30)
    ...buildProverbsAndNT(), // 92 days (Oct 1 - Dec 31)
  ];

  const daysInMonths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const entries: MeditationEntry[] = [];
  let cursor = 0;

  for (let m = 1; m <= 12; m++) {
    const dim = daysInMonths[m - 1];
    for (let d = 1; d <= dim; d++) {
      const seed = seeds[cursor];
      if (!seed) {
        throw new Error(`Missing meditation seed at day ${cursor + 1} (2027-${pad2(m)}-${pad2(d)})`);
      }
      const date = `2027-${pad2(m)}-${pad2(d)}`;
      entries.push({
        ...seed,
        dayOfYear: cursor + 1,
        date,
        month: m,
        dayOfMonth: d,
        displayDate: formatFrenchDay(d, m, 2027),
        shortDate: formatShortFrenchDay(d, m),
        sectionLabel: SECTION_LABELS[seed.section],
        themeLabel: THEME_LABELS[seed.theme],
        readMinutes: seed.readMinutes ?? 3,
      });
      cursor++;
    }
  }

  return entries;
}

export const MEDITATIONS_2027: MeditationEntry[] = buildAllMeditations2027();

export const MEDITATION_BY_DATE: Map<string, MeditationEntry> = new Map(
  MEDITATIONS_2027.map((m) => [m.date, m]),
);

export function getMeditationByDate(date: string): MeditationEntry | undefined {
  return MEDITATION_BY_DATE.get(date);
}

export function getMeditationsByMonth(month: number): MeditationEntry[] {
  return MEDITATIONS_2027.filter((m) => m.month === month);
}

export function getMeditationsBySection(section: SectionId): MeditationEntry[] {
  return MEDITATIONS_2027.filter((m) => m.section === section);
}

export function getMeditationsByTheme(theme: ThemeId): MeditationEntry[] {
  return MEDITATIONS_2027.filter((m) => m.theme === theme);
}
