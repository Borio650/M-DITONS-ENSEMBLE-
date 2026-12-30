import { BookOpen, CalendarDays, Compass, Home, PenLine } from 'lucide-react';
import type { AppView } from '../types/meditation';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const TABS: Array<{ id: AppView; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'À la une', icon: Home },
  { id: 'calendrier', label: '2027', icon: CalendarDays },
  { id: 'catalogue', label: 'Catalogue', icon: BookOpen },
  { id: 'themes', label: 'Thèmes', icon: Compass },
  { id: 'journal', label: 'Journal', icon: PenLine },
];

export function MobileBottomNav({ activeView, onNavigate }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navigation mobile"
      className="fixed bottom-0 left-0 right-0 z-40 grid h-[60px] grid-cols-5 items-center border-t border-white/[0.09] bg-[#0a0d0e]/95 px-1 backdrop-blur-xl md:hidden"
    >
      {TABS.map(({ id, label, icon: Icon }) => {
        const active = activeView === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-lg transition-colors cursor-pointer ${
              active ? 'text-emerald-300' : 'text-white/55 hover:text-white/85'
            }`}
          >
            <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.3 : 1.8} />
            <span className="text-[11px] font-medium leading-none whitespace-nowrap">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
