import { Megaphone } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  MEDITATIONS_2027,
  THEME_LABELS,
} from './data/meditations2027';
import {
  formatGoogleAuthError,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
  refreshAuthUser,
  testConnection,
} from './lib/firebase';
import {
  checkIsAdmin,
  deleteCloudUserNote,
  fetchAdminDrafts,
  fetchAdminNotes,
  fetchPublicSettings,
  fetchPublishedMeditations,
  loadCalendarSyncState,
  loadCloudUserNotes,
  loadCloudUserProfile,
  saveCalendarSyncState,
  saveCloudUserNote,
  saveCloudUserProfile,
} from './services/firestoreService';
import type {
  AdminDraft,
  AdminNote,
  AppView,
  CalendarSyncState,
  MeditationEntry,
  NotificationSettings,
  PublicSettings,
  PublishedMeditationOverride,
  SectionId,
  UserState,
} from './types/meditation';
import { getDefaultFeaturedDate, getRealTodayKey, getToday2027Key, getWeekWindow } from './utils/dateUtils';
import { CalendarAuthError, createSingleVerseEvent } from './utils/googleCalendar';
import {
  type BrowserNotificationPermission,
  getNotificationPermission,
  shouldTriggerMorningNotification,
  showMeditationNotification,
} from './utils/notifications';
import { loadUserState, saveUserState } from './utils/storage';
import { AdminView, type AdminTab } from './components/AdminView';
import { CalendarView } from './components/CalendarView';
import { CatalogueView } from './components/CatalogueView';
import { Header } from './components/Header';
import { HeroMeditation } from './components/HeroMeditation';
import { JournalView } from './components/JournalView';
import { MeditationCarousel } from './components/MeditationCarousel';
import { MeditationReaderModal } from './components/MeditationReaderModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NotificationModal } from './components/NotificationModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SavedListView } from './components/SavedListView';
import { SettingsView } from './components/SettingsView';
import { ThemesView } from './components/ThemesView';

const DEFAULT_PUBLIC_SETTINGS: PublicSettings = {
  announcementTitle: '',
  announcementBody: '',
  featuredDateOverride: '',
  defaultReminderTime: '07:00',
};

export default function App() {
  const [userState, setUserState] = useState<UserState>(() => loadUserState());
  const [activeView, setActiveView] = useState<AppView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get('view');
      if (viewParam === 'admin' || window.location.pathname === '/admin') {
        return 'admin';
      }
      if (viewParam === 'parametres' || window.location.pathname === '/parametres') {
        return 'parametres';
      }
    }
    return 'home';
  });
  const [adminFocusDate, setAdminFocusDate] = useState<string | undefined>(undefined);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab>('editor');
  const [catalogueInitialSection, setCatalogueInitialSection] = useState<SectionId | 'all'>('all');
  const [featuredDate, setFeaturedDate] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const paramDate = new URLSearchParams(window.location.search).get('date');
      if (paramDate && MEDITATIONS_2027.some((m) => m.date === paramDate)) {
        return paramDate;
      }
    }
    return getDefaultFeaturedDate();
  });

  // Auth & RBAC state
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Public published data (visible to ALL users)
  const [publishedOverrides, setPublishedOverrides] = useState<
    Record<string, PublishedMeditationOverride>
  >({});
  const [publicSettings, setPublicSettings] = useState<PublicSettings>(DEFAULT_PUBLIC_SETTINGS);

  // Strictly PRIVATE admin workspace state (never loaded for non-admins)
  const [adminDrafts, setAdminDrafts] = useState<Record<string, AdminDraft>>({});
  const [adminNotes, setAdminNotes] = useState<AdminNote[]>([]);

  // Per-user Google Calendar sync metadata (never stores OAuth tokens)
  const [calendarSync, setCalendarSync] = useState<CalendarSyncState | null>(null);
  const cloudHydratedRef = useRef(false);

  // Modals & browser notifications
  const [readerState, setReaderState] = useState<{
    entry: MeditationEntry;
    focus: 'verse' | 'prayer';
  } | null>(null);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [notifPermission, setNotifPermission] = useState<BrowserNotificationPermission>(() =>
    getNotificationPermission(),
  );

  // Load public published overrides & announcement on startup
  const refreshPublicData = useCallback(async () => {
    try {
      const [overrides, settings] = await Promise.all([
        fetchPublishedMeditations(),
        fetchPublicSettings(),
      ]);
      setPublishedOverrides(overrides);
      if (settings) {
        setPublicSettings(settings);
      }
    } catch (err) {
      console.warn('Public content load skipped (offline or unavailable):', err);
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!user) return;
    try {
      const [drafts, notes] = await Promise.all([
        fetchAdminDrafts(),
        fetchAdminNotes(user.uid),
      ]);
      setAdminDrafts(drafts);
      setAdminNotes(notes);
    } catch (err) {
      console.warn('Admin data load skipped:', err);
    }
  }, [user]);

  useEffect(() => {
    void testConnection();
    void refreshPublicData();
  }, [refreshPublicData]);

  // Auth listener separating admin access from regular users
  useEffect(() => {
    const unsubscribe = initAuth(async (signedInUser, token) => {
      setUser(signedInUser);
      setAccessToken(token);
      if (!signedInUser) {
        setIsAdmin(false);
        setAdminDrafts({});
        setAdminNotes([]);
        setCalendarSync(null);
        cloudHydratedRef.current = false;
        return;
      }

      const adminFlag = await checkIsAdmin(signedInUser);
      setIsAdmin(adminFlag);
      if (!adminFlag) {
        setAdminDrafts({});
        setAdminNotes([]);
      } else {
        try {
          const [drafts, notes] = await Promise.all([
            fetchAdminDrafts(),
            fetchAdminNotes(signedInUser.uid),
          ]);
          setAdminDrafts(drafts);
          setAdminNotes(notes);
        } catch (err) {
          console.warn('Failed to fetch admin data:', err);
        }
      }

      // Hydrate user's strictly private profile, notes, and Calendar sync state
      try {
        const [profile, notes, calState] = await Promise.all([
          loadCloudUserProfile(signedInUser.uid),
          loadCloudUserNotes(signedInUser.uid),
          loadCalendarSyncState(signedInUser.uid),
        ]);
        setCalendarSync(calState);
        if (profile) {
          setUserState((prev) => ({
            readDates: Array.from(new Set([...prev.readDates, ...profile.readDates])),
            savedDates: Array.from(new Set([...prev.savedDates, ...profile.savedDates])),
            notes: { ...prev.notes, ...notes },
            notifications: {
              ...prev.notifications,
              time: profile.reminderTime || prev.notifications.time,
              enabled: profile.notificationsEnabled,
            },
          }));
        } else if (Object.keys(notes).length > 0) {
          setUserState((prev) => ({ ...prev, notes: { ...prev.notes, ...notes } }));
        }
        cloudHydratedRef.current = true;
      } catch (err) {
        console.warn('User cloud profile hydration skipped:', err);
      }
    });
    return unsubscribe;
  }, []);

  // Apply admin featured date override when no URL ?date= param is set
  useEffect(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('date')) {
      return;
    }
    if (publicSettings.featuredDateOverride) {
      setFeaturedDate(publicSettings.featuredDateOverride);
    }
  }, [publicSettings.featuredDateOverride]);

  // Persist user state locally on every update (offline-first PWA)
  useEffect(() => {
    saveUserState(userState);
  }, [userState]);

  // Debounced cloud sync for authenticated user's private profile (readDates/savedDates/reminderTime)
  useEffect(() => {
    if (!user || !user.emailVerified || !cloudHydratedRef.current) return;
    const timer = window.setTimeout(() => {
      void saveCloudUserProfile({
        ownerId: user.uid,
        displayName: user.displayName || 'Membre',
        readDates: userState.readDates,
        savedDates: userState.savedDates,
        reminderTime: userState.notifications.time,
        notificationsEnabled: userState.notifications.enabled,
      }).catch((err) => console.warn('Cloud profile sync skipped:', err));
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [
    user,
    userState.readDates,
    userState.savedDates,
    userState.notifications.time,
    userState.notifications.enabled,
  ]);

  // Merge published admin overrides onto the base 365-day plan (NEVER merges admin drafts!)
  // Prayer and exhortation (reflection) remain strictly empty unless explicitly published by the administrator.
  const meditations = useMemo<MeditationEntry[]>(() => {
    return MEDITATIONS_2027.map((base) => {
      const pub = publishedOverrides[base.date];
      if (!pub) return { ...base, prayer: '', reflection: '' };
      return {
        ...base,
        title: pub.title,
        reference: pub.reference,
        verse: pub.verse,
        prayer: pub.prayer?.trim() ? pub.prayer : '',
        reflection: pub.reflection?.trim() ? pub.reflection : '',
        theme: pub.theme,
        themeLabel: THEME_LABELS[pub.theme] ?? base.themeLabel,
        palette: pub.palette,
        emblem: pub.emblem,
      };
    });
  }, [publishedOverrides]);

  const meditationByDate = useMemo(() => {
    const map = new Map<string, MeditationEntry>();
    for (const m of meditations) {
      map.set(m.date, m);
    }
    return map;
  }, [meditations]);

  // Morning 07:00 browser scheduler loop while app is open
  useEffect(() => {
    if (!userState.notifications.enabled || notifPermission !== 'granted') return;

    const checkSchedule = async () => {
      const now = new Date();
      const realToday = getRealTodayKey(now);
      if (
        shouldTriggerMorningNotification(
          now,
          userState.notifications.time,
          userState.notifications.lastNotifiedDate,
          realToday,
        )
      ) {
        const entry = meditationByDate.get(getToday2027Key(now)) ?? meditations[0];
        const sent = await showMeditationNotification(entry);
        if (sent) {
          setUserState((prev) => ({
            ...prev,
            notifications: {
              ...prev.notifications,
              lastNotifiedDate: realToday,
            },
          }));
        }
      }
    };

    void checkSchedule();
    const timer = window.setInterval(() => {
      void checkSchedule();
    }, 30_000);

    return () => window.clearInterval(timer);
  }, [
    userState.notifications.enabled,
    userState.notifications.time,
    userState.notifications.lastNotifiedDate,
    notifPermission,
    meditationByDate,
    meditations,
  ]);

  const readSet = useMemo(() => new Set(userState.readDates), [userState.readDates]);
  const savedSet = useMemo(() => new Set(userState.savedDates), [userState.savedDates]);

  const featuredEntry = useMemo(
    () => meditationByDate.get(featuredDate) ?? meditations[0],
    [meditationByDate, meditations, featuredDate],
  );

  const weekEntries = useMemo(
    () => getWeekWindow(meditations, featuredEntry.date, 7),
    [meditations, featuredEntry.date],
  );
  const psalmsJanAprEntries = useMemo(
    () => meditations.filter((m) => m.section === 'psaumes_32_150'),
    [meditations],
  );
  const epistlesEntries = useMemo(
    () => meditations.filter((m) => m.section === 'epitres_paul'),
    [meditations],
  );
  const proverbsEntries = useMemo(
    () => meditations.filter((m) => m.section === 'proverbes'),
    [meditations],
  );
  const ntEntries = useMemo(
    () => meditations.filter((m) => m.section === 'nouveau_testament'),
    [meditations],
  );

  const handleGoogleSignIn = useCallback(async (forceConsent = false): Promise<string | null> => {
    setGoogleAuthError(null);
    try {
      const result = await googleSignIn({ forceConsent });
      setUser(result.user);
      setAccessToken(result.accessToken);
      const adminFlag = await checkIsAdmin(result.user);
      setIsAdmin(adminFlag);
      if (adminFlag) {
        try {
          const [drafts, notes] = await Promise.all([
            fetchAdminDrafts(),
            fetchAdminNotes(result.user.uid),
          ]);
          setAdminDrafts(drafts);
          setAdminNotes(notes);
        } catch (err) {
          console.warn('Admin data load skipped:', err);
        }
      }
      return result.accessToken;
    } catch (err) {
      setGoogleAuthError(formatGoogleAuthError(err));
      console.error('Google Sign-In failed:', err);
      return null;
    }
  }, []);

  const handleRefreshAuth = useCallback(async () => {
    const refreshed = await refreshAuthUser();
    setUser(refreshed);
    if (!refreshed) {
      setIsAdmin(false);
      setAdminDrafts({});
      setAdminNotes([]);
      return;
    }
    const adminFlag = await checkIsAdmin(refreshed);
    setIsAdmin(adminFlag);
    if (adminFlag) {
      try {
        const [drafts, notes] = await Promise.all([
          fetchAdminDrafts(),
          fetchAdminNotes(refreshed.uid),
        ]);
        setAdminDrafts(drafts);
        setAdminNotes(notes);
      } catch (err) {
        console.warn('Admin data load skipped:', err);
      }
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setGoogleAuthError(null);
    setIsAdmin(false);
    setAdminDrafts({});
    setAdminNotes([]);
    setCalendarSync(null);
    cloudHydratedRef.current = false;
  }, []);

  const handleCalendarSyncUpdate = useCallback(
    async (next: {
      recurringEventId?: string;
      reminderTime: string;
      pushedIncrement?: number;
    }) => {
      if (!user || !user.emailVerified) return;
      const merged: CalendarSyncState = {
        ownerId: user.uid,
        recurringEventId:
          next.recurringEventId !== undefined
            ? next.recurringEventId
            : calendarSync?.recurringEventId ?? '',
        reminderTime: next.reminderTime,
        pushedDatesCount: (calendarSync?.pushedDatesCount ?? 0) + (next.pushedIncrement ?? 0),
      };
      setCalendarSync(merged);
      await saveCalendarSyncState(merged);
    },
    [user, calendarSync],
  );

  const handlePushEntryToCalendar = useCallback(
    async (entry: MeditationEntry): Promise<string> => {
      let token = getAccessToken() || accessToken;
      if (!token) {
        token = await handleGoogleSignIn(true);
      }
      if (!token) {
        return 'Connexion Google Agenda annulée.';
      }
      const appUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
      try {
        await createSingleVerseEvent(token, entry, userState.notifications.time, appUrl);
        await handleCalendarSyncUpdate({
          reminderTime: userState.notifications.time,
          pushedIncrement: 1,
        });
        return `Verset « ${entry.reference} » ajouté à votre Google Agenda (${userState.notifications.time.replace(':', 'h')}).`;
      } catch (err) {
        if (err instanceof CalendarAuthError) {
          throw err;
        }
        throw err;
      }
    },
    [accessToken, handleGoogleSignIn, userState.notifications.time, handleCalendarSyncUpdate],
  );

  const handleNavigate = useCallback((view: AppView) => {
    setActiveView(view);
    if (view !== 'admin') {
      setAdminInitialTab('editor');
    }
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (view === 'admin') {
        url.searchParams.set('view', 'admin');
      } else if (view === 'parametres') {
        url.searchParams.set('view', 'parametres');
        if (url.pathname === '/admin') url.pathname = '/';
      } else {
        url.searchParams.delete('view');
        if (url.pathname === '/admin' || url.pathname === '/parametres') {
          url.pathname = '/';
        }
      }
      window.history.replaceState({}, '', url.toString());
    }
    if (view !== 'catalogue') {
      setCatalogueInitialSection('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenAdminSettings = useCallback(() => {
    setAdminInitialTab('settings');
    setActiveView('admin');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('view', 'admin');
      window.history.replaceState({}, '', url.toString());
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCatalogueSection = useCallback((section: SectionId) => {
    setCatalogueInitialSection(section);
    setActiveView('catalogue');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleRead = useCallback((date: string) => {
    setUserState((prev) => {
      const exists = prev.readDates.includes(date);
      return {
        ...prev,
        readDates: exists
          ? prev.readDates.filter((d) => d !== date)
          : [...prev.readDates, date],
      };
    });
  }, []);

  const handleToggleSave = useCallback((date: string) => {
    setUserState((prev) => {
      const exists = prev.savedDates.includes(date);
      return {
        ...prev,
        savedDates: exists
          ? prev.savedDates.filter((d) => d !== date)
          : [...prev.savedDates, date],
      };
    });
  }, []);

  const handleSaveNote = useCallback(
    (date: string, text: string) => {
      setUserState((prev) => ({
        ...prev,
        notes: {
          ...prev.notes,
          [date]: text,
        },
      }));
      if (user && user.emailVerified) {
        if (text.trim()) {
          void saveCloudUserNote(user.uid, date, text).catch((err) =>
            console.warn('Cloud note save skipped:', err),
          );
        } else {
          void deleteCloudUserNote(user.uid, date).catch((err) =>
            console.warn('Cloud note delete skipped:', err),
          );
        }
      }
    },
    [user],
  );

  const handleUpdateNotifications = useCallback((next: NotificationSettings) => {
    setUserState((prev) => ({
      ...prev,
      notifications: next,
    }));
  }, []);

  const handleSelectEntry = useCallback(
    (entry: MeditationEntry, focus: 'verse' | 'prayer' = 'verse') => {
      setFeaturedDate(entry.date);
      setReaderState({ entry, focus });
    },
    [],
  );

  const handleRandomPick = useCallback(() => {
    const idx = Math.floor(Math.random() * meditations.length);
    const chosen = meditations[idx];
    setFeaturedDate(chosen.date);
    setReaderState({ entry: chosen, focus: 'verse' });
  }, [meditations]);

  const readerIndex = readerState
    ? meditations.findIndex((e) => e.date === readerState.entry.date)
    : -1;

  return (
    <div className="min-h-screen bg-[#0a0d0e] pb-20 text-[#f2f4f5] md:pb-0">
      <Header
        activeView={activeView}
        savedCount={userState.savedDates.length}
        isAdmin={isAdmin}
        onNavigate={handleNavigate}
      />

      <main>
        {activeView === 'home' && (
          <>
            <HeroMeditation
              entry={featuredEntry}
              isRead={readSet.has(featuredEntry.date)}
              isSaved={savedSet.has(featuredEntry.date)}
              notificationSettings={userState.notifications}
              notificationPermission={notifPermission}
              onReadNow={handleSelectEntry}
              onToggleSave={handleToggleSave}
              onToggleRead={handleToggleRead}
              onRandomPick={handleRandomPick}
              onOpenNotifications={() => setShowNotifModal(true)}
            />

            {/* Public community announcement banner published by Admin */}
            {publicSettings.announcementTitle && (
              <div className="mx-auto max-w-[1380px] px-4 pt-6 sm:px-6 lg:px-8">
                <div className="flex items-start gap-3.5 rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.08] px-5 py-4">
                  <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-white">
                      {publicSettings.announcementTitle}
                    </h2>
                    {publicSettings.announcementBody && (
                      <p className="mt-0.5 text-sm text-white/75 leading-relaxed">
                        {publicSettings.announcementBody}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mx-auto max-w-[1380px] space-y-11 px-4 py-7 sm:px-6 lg:px-8 lg:py-8">
              <MeditationCarousel
                title="Cette semaine"
                subtitle={`${weekEntries[0]?.shortDate} – ${weekEntries[weekEntries.length - 1]?.shortDate} · 7 méditations`}
                entries={weekEntries}
                readSet={readSet}
                savedSet={savedSet}
                onSelect={handleSelectEntry}
                onToggleSave={handleToggleSave}
                onSeeAll={() => handleNavigate('calendrier')}
              />

              <MeditationCarousel
                title="1er janv. – 30 avr. · Psaumes 32 à 150"
                subtitle="120 jours · un ou plusieurs versets choisis par jour"
                entries={psalmsJanAprEntries.filter((_, i) => i % 4 === 0)}
                readSet={readSet}
                savedSet={savedSet}
                onSelect={handleSelectEntry}
                onToggleSave={handleToggleSave}
                onSeeAll={() => handleOpenCatalogueSection('psaumes_32_150')}
              />

              <MeditationCarousel
                title="Mai à septembre · Épîtres de Paul"
                subtitle="153 jours · Romains à Philémon"
                entries={epistlesEntries.filter((_, i) => i % 5 === 0)}
                readSet={readSet}
                savedSet={savedSet}
                onSelect={handleSelectEntry}
                onToggleSave={handleToggleSave}
                onSeeAll={() => handleOpenCatalogueSection('epitres_paul')}
              />

              <MeditationCarousel
                title="Octobre · Livre des Proverbes"
                subtitle="1er au 31 oct. · 1 verset par jour"
                entries={proverbsEntries}
                readSet={readSet}
                savedSet={savedSet}
                onSelect={handleSelectEntry}
                onToggleSave={handleToggleSave}
                onSeeAll={() => handleOpenCatalogueSection('proverbes')}
              />

              <MeditationCarousel
                title="Novembre & décembre · Vie de Jésus"
                subtitle="61 jours · miracles, paraboles et naissance"
                entries={[
                  ...ntEntries.slice(0, 10),
                  ...ntEntries.slice(30, 56),
                ]}
                readSet={readSet}
                savedSet={savedSet}
                onSelect={handleSelectEntry}
                onToggleSave={handleToggleSave}
                onSeeAll={() => handleOpenCatalogueSection('nouveau_testament')}
              />

            </div>
          </>
        )}

        {activeView === 'calendrier' && (
          <CalendarView
            entries={meditations}
            initialMonth={featuredEntry.month}
            featuredDate={featuredEntry.date}
            readSet={readSet}
            savedSet={savedSet}
            onSelect={handleSelectEntry}
          />
        )}

        {activeView === 'catalogue' && (
          <CatalogueView
            key={catalogueInitialSection}
            entries={meditations}
            initialSection={catalogueInitialSection}
            readSet={readSet}
            savedSet={savedSet}
            onSelect={handleSelectEntry}
            onToggleSave={handleToggleSave}
          />
        )}

        {activeView === 'themes' && (
          <ThemesView
            entries={meditations}
            readSet={readSet}
            savedSet={savedSet}
            onSelect={handleSelectEntry}
          />
        )}

        {activeView === 'journal' && (
          <JournalView
            entries={meditations}
            readDates={userState.readDates}
            notes={userState.notes}
            onSelect={handleSelectEntry}
          />
        )}

        {activeView === 'liste' && (
          <SavedListView
            entries={meditations}
            savedDates={userState.savedDates}
            readSet={readSet}
            onSelect={handleSelectEntry}
            onToggleSave={handleToggleSave}
            onRandomPick={handleRandomPick}
          />
        )}

        {activeView === 'parametres' && (
          <SettingsView
            settings={userState.notifications}
            publicSettings={publicSettings}
            permission={notifPermission}
            featuredEntry={featuredEntry}
            user={user}
            isAdmin={isAdmin}
            accessToken={accessToken}
            googleAuthError={googleAuthError}
            calendarSync={calendarSync}
            onUpdateSettings={handleUpdateNotifications}
            onPermissionChange={setNotifPermission}
            onRequestGoogleAuth={handleGoogleSignIn}
            onCalendarSyncUpdate={handleCalendarSyncUpdate}
            onOpenAdminSettings={handleOpenAdminSettings}
            onSignOut={handleSignOut}
          />
        )}

        {activeView === 'admin' && (
          <AdminView
            key={`${adminFocusDate || 'default'}-${adminInitialTab}`}
            user={user}
            isAdmin={isAdmin}
            baseEntries={MEDITATIONS_2027}
            publishedOverrides={publishedOverrides}
            drafts={adminDrafts}
            publicSettings={publicSettings}
            adminNotes={adminNotes}
            accessToken={accessToken}
            googleAuthError={googleAuthError}
            calendarSync={calendarSync}
            savedSet={savedSet}
            defaultReminderTime={userState.notifications.time}
            initialDate={adminFocusDate}
            initialTab={adminInitialTab}
            onRefreshAdminData={refreshAdminData}
            onRefreshPublicData={refreshPublicData}
            onPreviewPublic={() => handleNavigate('home')}
            onToggleSave={handleToggleSave}
            onRequestGoogleAuth={handleGoogleSignIn}
            onCalendarSyncUpdate={handleCalendarSyncUpdate}
            onRefreshAuth={handleRefreshAuth}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      <footer className="mt-14 border-t border-white/[0.07] bg-[#090c0d]">
        <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2.5 text-xs leading-relaxed text-white/50">
            <h2 className="text-sm font-semibold text-white/85">MÉDITONS ENSEMBLE — Parcours 2027</h2>
            <p>
              365 jours de méditations bibliques : du 1er janvier au 30 avril autour des Psaumes 32 à 150 (un ou plusieurs versets choisis par l’administrateur chaque jour), mai à septembre consacrés aux Épîtres de Paul (Romains à Philémon), octobre dédié au Livre des Proverbes (chapitres 1 à 31, un verset par jour), et novembre–décembre sur le Nouveau Testament (ministère, miracles, paraboles et naissance de Jésus).
            </p>
            <p>
              Vos notes personnelles, votre liste et votre progression restent strictement privées et accessibles hors ligne grâce au mode PWA. Connectez Google pour synchroniser vos rappels quotidiens à 7h00 via Google Agenda.
            </p>
          </div>
        </div>
      </footer>

      <MobileBottomNav activeView={activeView} onNavigate={handleNavigate} />
      <OfflineIndicator />

      {readerState && (
        <MeditationReaderModal
          entry={meditationByDate.get(readerState.entry.date) ?? readerState.entry}
          focusSection={readerState.focus}
          isRead={readSet.has(readerState.entry.date)}
          isSaved={savedSet.has(readerState.entry.date)}
          note={userState.notes[readerState.entry.date] ?? ''}
          hasPrev={readerIndex > 0}
          hasNext={readerIndex >= 0 && readerIndex < meditations.length - 1}
          isSignedIn={Boolean(user)}
          isAdmin={isAdmin}
          reminderTime={userState.notifications.time}
          onClose={() => setReaderState(null)}
          onEditInAdmin={(date) => {
            setReaderState(null);
            setAdminFocusDate(date);
            setActiveView('admin');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onPrev={() => {
            if (readerIndex > 0) {
              const prevEntry = meditations[readerIndex - 1];
              setFeaturedDate(prevEntry.date);
              setReaderState({ entry: prevEntry, focus: 'verse' });
            }
          }}
          onNext={() => {
            if (readerIndex >= 0 && readerIndex < meditations.length - 1) {
              const nextEntry = meditations[readerIndex + 1];
              setFeaturedDate(nextEntry.date);
              setReaderState({ entry: nextEntry, focus: 'verse' });
            }
          }}
          onToggleRead={handleToggleRead}
          onToggleSave={handleToggleSave}
          onSaveNote={handleSaveNote}
          onPushToCalendar={handlePushEntryToCalendar}
        />
      )}

      {showNotifModal && (
        <NotificationModal
          settings={userState.notifications}
          permission={notifPermission}
          featuredEntry={featuredEntry}
          user={user}
          accessToken={accessToken}
          calendarSync={calendarSync}
          onUpdateSettings={handleUpdateNotifications}
          onPermissionChange={setNotifPermission}
          onRequestGoogleAuth={handleGoogleSignIn}
          onCalendarSyncUpdate={handleCalendarSyncUpdate}
          onClose={() => setShowNotifModal(false)}
        />
      )}

    </div>
  );
}
