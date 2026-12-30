import { Bookmark, ShieldCheck, UserCircle2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AppView } from '../types/meditation';

interface HeaderProps {
  activeView: AppView;
  savedCount: number;
  user: User | null;
  isAdmin: boolean;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'home', label: 'À la une' },
  { id: 'calendrier', label: 'Calendrier' },
  { id: 'catalogue', label: 'Catalogue' },
  { id: 'themes', label: 'Thèmes' },
  { id: 'journal', label: 'Journal' },
];

export function Header({
  activeView,
  savedCount,
  user,
  isAdmin,
  onNavigate,
  onOpenAuth,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-white/[0.06] bg-[#0a0d0e]/85 backdrop-blur-xl md:h-16">
      <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark & wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-md sm:gap-2.5"
        >
          <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7 shrink-0" aria-hidden="true">
            <rect width="36" height="36" rx="9" fill="#0f2922" />
            <rect x="16.5" y="7" width="3" height="12" rx="1.2" fill="#ffffff" />
            <rect x="12.5" y="10.5" width="11" height="2.8" rx="1.2" fill="#ffffff" />
            <path
              d="M7.5 21.5c3.8-1.5 7.4-1 10.5 1.1 3.1-2.1 6.7-2.6 10.5-1.1v7c-3.8-1.5-7.4-1-10.5 1.1-3.1-2.1-6.7-2.6-10.5-1.1v-7z"
              fill="#6ee7b7"
            />
          </svg>
          <span className="font-display text-lg font-extrabold tracking-[0.02em] text-white sm:text-[22px]">
            MÉDITONS <span className="text-emerald-400">ENSEMBLE</span>
          </span>
        </button>

        {/* Zone 2: Desktop segmented navigation matching CinéReco */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-0.5 rounded-full border border-white/[0.1] bg-[#121618]/90 p-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0a0d0e] font-semibold'
                    : 'text-white/75 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Right actions (Ma liste + Admin ONLY for verified admin + Account) */}
        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 cursor-pointer sm:px-3.5 sm:py-2 sm:text-sm ${
                activeView === 'admin'
                  ? 'border-emerald-300 bg-emerald-400 text-[#0a0d0e]'
                  : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('liste')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition whitespace-nowrap shrink-0 cursor-pointer sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm ${
              activeView === 'liste'
                ? 'border-white bg-white text-[#0a0d0e] font-semibold'
                : 'border-white/[0.12] bg-[#14191c] text-white/90 hover:border-white/25 hover:bg-white/[0.08]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Ma liste</span>
            {savedCount > 0 && (
              <span
                className={`tabular-nums text-xs ${
                  activeView === 'liste' ? 'text-[#0a0d0e]/75' : 'text-emerald-300'
                }`}
              >
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={user ? 'Ouvrir mon compte Google' : 'Connexion Google'}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#14191c] px-2.5 text-xs font-medium text-white/90 transition hover:border-white/25 hover:bg-white/[0.08] whitespace-nowrap shrink-0 cursor-pointer sm:h-9 sm:px-3"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Profil'}
                className="h-5 w-5 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <UserCircle2 className="h-4 w-4 shrink-0 text-white/80" />
            )}
            <span className="hidden md:inline">
              {user ? (user.displayName?.split(' ')[0] || 'Compte') : 'Connexion'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
