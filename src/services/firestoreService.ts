import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import {
  ADMIN_EMAIL,
  BLUEPRINT_LIMITS,
  clampString,
  isValidDate2027,
  normalizeReminderTime,
  OPTIONAL_DATE_2027_REGEX,
  sanitizeDateList,
} from '../lib/validation';
import type {
  AdminDraft,
  AdminNote,
  AdminNoteCategory,
  CalendarSyncState,
  PublicSettings,
  PublishedMeditationOverride,
} from '../types/meditation';

export interface CloudUserProfile {
  ownerId: string;
  displayName: string;
  readDates: string[];
  savedDates: string[];
  reminderTime: string;
  notificationsEnabled: boolean;
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

// -----------------------------------------------------------------------------
// Public Read-Only Queries (Visible to All Users)
// -----------------------------------------------------------------------------
export async function fetchPublishedMeditations(): Promise<Record<string, PublishedMeditationOverride>> {
  const path = 'published_meditations';
  try {
    const q = query(collection(db, path), limit(365));
    const snap = await getDocs(q);
    const out: Record<string, PublishedMeditationOverride> = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data() as PublishedMeditationOverride;
      if (data?.date && isValidDate2027(data.date)) {
        out[data.date] = data;
      }
    });
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicSettings(): Promise<PublicSettings | null> {
  const path = 'public_settings/featured';
  try {
    const snap = await getDoc(doc(db, 'public_settings', 'featured'));
    if (!snap.exists()) return null;
    return snap.data() as PublicSettings;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// -----------------------------------------------------------------------------
// Admin-Only Editorial Operations (Strictly Rejected for Non-Admins by Rules)
// -----------------------------------------------------------------------------
export async function fetchAdminDrafts(): Promise<Record<string, AdminDraft>> {
  const path = 'admin_drafts';
  try {
    const q = query(collection(db, path), limit(365));
    const snap = await getDocs(q);
    const out: Record<string, AdminDraft> = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data() as AdminDraft;
      if (data?.date && isValidDate2027(data.date)) {
        out[data.date] = data;
      }
    });
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAdminDraft(
  uid: string,
  draft: Omit<AdminDraft, 'updatedBy' | 'updatedAt'>,
): Promise<void> {
  const path = `admin_drafts/${draft.date}`;
  try {
    await setDoc(doc(db, 'admin_drafts', draft.date), {
      date: draft.date,
      title: clampString(draft.title, BLUEPRINT_LIMITS.titleMax) || 'Sans titre',
      reference: clampString(draft.reference, BLUEPRINT_LIMITS.referenceMax) || 'Référence',
      verse: clampString(draft.verse, BLUEPRINT_LIMITS.verseMax) || 'Verset',
      reflection: clampString(draft.reflection, BLUEPRINT_LIMITS.reflectionMax) || 'Réflexion',
      prayer: clampString(draft.prayer, BLUEPRINT_LIMITS.prayerMax) || 'Prière',
      theme: draft.theme,
      palette: draft.palette,
      emblem: draft.emblem,
      internalNote: clampString(draft.internalNote, BLUEPRINT_LIMITS.internalNoteMax),
      status: draft.status,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishMeditation(
  uid: string,
  payload: Omit<AdminDraft, 'updatedBy' | 'updatedAt' | 'status'>,
): Promise<void> {
  const pubPath = `published_meditations/${payload.date}`;
  try {
    await setDoc(doc(db, 'published_meditations', payload.date), {
      date: payload.date,
      title: clampString(payload.title, BLUEPRINT_LIMITS.titleMax) || 'Sans titre',
      reference: clampString(payload.reference, BLUEPRINT_LIMITS.referenceMax) || 'Référence',
      verse: clampString(payload.verse, BLUEPRINT_LIMITS.verseMax) || 'Verset',
      reflection: clampString(payload.reflection, BLUEPRINT_LIMITS.reflectionMax) || 'Réflexion',
      prayer: clampString(payload.prayer, BLUEPRINT_LIMITS.prayerMax) || 'Prière',
      theme: payload.theme,
      palette: payload.palette,
      emblem: payload.emblem,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    await saveAdminDraft(uid, { ...payload, status: 'published' });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, pubPath);
  }
}

export async function unpublishMeditation(date: string): Promise<void> {
  const path = `published_meditations/${date}`;
  try {
    await deleteDoc(doc(db, 'published_meditations', date));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePublicSettings(
  uid: string,
  settings: Omit<PublicSettings, 'updatedBy' | 'updatedAt'>,
): Promise<void> {
  const path = 'public_settings/featured';
  const featured = OPTIONAL_DATE_2027_REGEX.test(settings.featuredDateOverride)
    ? settings.featuredDateOverride
    : '';
  try {
    await setDoc(doc(db, 'public_settings', 'featured'), {
      announcementTitle: clampString(settings.announcementTitle, BLUEPRINT_LIMITS.announcementTitleMax),
      announcementBody: clampString(settings.announcementBody, BLUEPRINT_LIMITS.announcementBodyMax),
      featuredDateOverride: featured,
      defaultReminderTime: normalizeReminderTime(settings.defaultReminderTime),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAdminNotes(uid: string): Promise<AdminNote[]> {
  const path = 'admin_notes';
  try {
    const q = query(
      collection(db, path),
      where('authorId', '==', uid),
      limit(100),
    );
    const snap = await getDocs(q);
    const list: AdminNote[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Omit<AdminNote, 'id'>;
      list.push({ id: docSnap.id, ...data });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAdminNote(
  uid: string,
  title: string,
  content: string,
  category: AdminNoteCategory,
): Promise<string> {
  const noteId = `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `admin_notes/${noteId}`;
  try {
    await setDoc(doc(db, 'admin_notes', noteId), {
      authorId: uid,
      title: clampString(title, BLUEPRINT_LIMITS.adminNoteTitleMax) || 'Note',
      content: clampString(content, BLUEPRINT_LIMITS.adminNoteContentMax) || '-',
      category,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return noteId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAdminNote(noteId: string): Promise<void> {
  const path = `admin_notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'admin_notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -----------------------------------------------------------------------------
// Private Per-User Progress, Notes & Google Calendar Sync Metadata
// -----------------------------------------------------------------------------
export async function loadCloudUserProfile(uid: string): Promise<CloudUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as CloudUserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudUserProfile(profile: CloudUserProfile): Promise<void> {
  const path = `users/${profile.ownerId}`;
  try {
    await setDoc(doc(db, 'users', profile.ownerId), {
      ownerId: profile.ownerId,
      displayName: clampString(profile.displayName, BLUEPRINT_LIMITS.displayNameMax),
      readDates: sanitizeDateList(profile.readDates),
      savedDates: sanitizeDateList(profile.savedDates),
      reminderTime: normalizeReminderTime(profile.reminderTime),
      notificationsEnabled: Boolean(profile.notificationsEnabled),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCloudUserNotes(uid: string): Promise<Record<string, string>> {
  const path = `users/${uid}/notes`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(365),
    );
    const snap = await getDocs(q);
    const notes: Record<string, string> = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data() as { date?: string; text?: string };
      if (data.date && typeof data.text === 'string' && data.text.trim()) {
        notes[data.date] = data.text;
      }
    });
    return notes;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudUserNote(
  uid: string,
  date: string,
  text: string,
): Promise<void> {
  if (!isValidDate2027(date)) return;
  const path = `users/${uid}/notes/${date}`;
  try {
    await setDoc(doc(db, 'users', uid, 'notes', date), {
      ownerId: uid,
      date,
      text: clampString(text, BLUEPRINT_LIMITS.userNoteMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudUserNote(uid: string, date: string): Promise<void> {
  if (!isValidDate2027(date)) return;
  const path = `users/${uid}/notes/${date}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'notes', date));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadCalendarSyncState(uid: string): Promise<CalendarSyncState | null> {
  const path = `users/${uid}/calendar_sync/state`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'calendar_sync', 'state'));
    if (!snap.exists()) return null;
    return snap.data() as CalendarSyncState;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCalendarSyncState(
  state: Omit<CalendarSyncState, 'updatedAt'>,
): Promise<void> {
  const path = `users/${state.ownerId}/calendar_sync/state`;
  try {
    await setDoc(doc(db, 'users', state.ownerId, 'calendar_sync', 'state'), {
      ownerId: state.ownerId,
      recurringEventId: clampString(state.recurringEventId, BLUEPRINT_LIMITS.eventIdMax),
      reminderTime: normalizeReminderTime(state.reminderTime),
      pushedDatesCount: Math.max(0, Math.min(10000, Math.floor(state.pushedDatesCount))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
