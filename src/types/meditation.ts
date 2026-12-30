export type SectionId =
  | 'psaumes_hiver'
  | 'psaumes_avril'
  | 'epitres_paul'
  | 'proverbes'
  | 'nouveau_testament';

export type ThemeId =
  | 'esperance'
  | 'paix'
  | 'sagesse'
  | 'amour'
  | 'foi'
  | 'pardon'
  | 'force'
  | 'gratitude'
  | 'priere'
  | 'lumiere';

export type EmblemKind =
  | 'book'
  | 'harp'
  | 'olive'
  | 'lamp'
  | 'crown'
  | 'dove'
  | 'star'
  | 'scroll'
  | 'waves'
  | 'anchor'
  | 'wheat'
  | 'cross'
  | 'flame'
  | 'sun'
  | 'heart'
  | 'shield'
  | 'path'
  | 'chalice';

export type ColorPaletteKey =
  | 'emerald'
  | 'teal'
  | 'indigo'
  | 'plum'
  | 'amber'
  | 'crimson'
  | 'sapphire'
  | 'bronze';

export interface MeditationSeed {
  title: string;
  reference: string;
  psalmRange?: number[]; // Specifically for April 1-30 covering Psalms 32..150
  book: string;
  testament: 'Ancien Testament' | 'Nouveau Testament';
  section: SectionId;
  theme: ThemeId;
  secondaryTheme?: string;
  verse: string;
  reflection: string;
  prayer: string;
  emblem: EmblemKind;
  palette: ColorPaletteKey;
  readMinutes?: number;
}

export interface MeditationEntry extends MeditationSeed {
  dayOfYear: number; // 1..365
  date: string; // YYYY-MM-DD (2027)
  month: number; // 1..12
  dayOfMonth: number; // 1..31
  displayDate: string; // e.g. "1er avril 2027"
  shortDate: string; // e.g. "1 avr."
  sectionLabel: string;
  themeLabel: string;
  readMinutes: number;
}

export interface NotificationSettings {
  enabled: boolean;
  time: string; // "HH:mm", defaults to "07:00"
  lastNotifiedDate: string | null; // YYYY-MM-DD
}

export interface UserState {
  readDates: string[]; // array of YYYY-MM-DD
  savedDates: string[]; // array of YYYY-MM-DD (Ma liste)
  notes: Record<string, string>; // date -> journal note
  notifications: NotificationSettings;
}

export type AppView =
  | 'home'
  | 'calendrier'
  | 'catalogue'
  | 'themes'
  | 'journal'
  | 'liste'
  | 'admin';

export interface PublishedMeditationOverride {
  date: string;
  title: string;
  reference: string;
  verse: string;
  reflection: string;
  prayer: string;
  theme: ThemeId;
  palette: ColorPaletteKey;
  emblem: EmblemKind;
  updatedBy: string;
  updatedAt?: unknown;
}

export interface AdminDraft extends PublishedMeditationOverride {
  internalNote: string;
  status: 'draft' | 'published';
}

export interface PublicSettings {
  announcementTitle: string;
  announcementBody: string;
  featuredDateOverride: string; // "" or YYYY-MM-DD
  defaultReminderTime: string; // "HH:mm"
  updatedBy?: string;
  updatedAt?: unknown;
}

export type AdminNoteCategory = 'editorial' | 'calendrier' | 'communaute';

export interface AdminNote {
  id: string;
  authorId: string;
  title: string;
  content: string;
  category: AdminNoteCategory;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CalendarSyncState {
  ownerId: string;
  recurringEventId: string;
  reminderTime: string;
  pushedDatesCount: number;
  updatedAt?: unknown;
}

