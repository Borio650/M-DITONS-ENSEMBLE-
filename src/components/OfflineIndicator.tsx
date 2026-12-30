import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-center gap-2 rounded-full border border-amber-400/30 bg-[#1a160c]/95 px-4 py-2 text-xs font-medium text-amber-200 shadow-lg backdrop-blur-md md:bottom-5 md:left-auto md:right-5"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Mode hors ligne — Les 365 méditations restent accessibles</span>
    </div>
  );
}
