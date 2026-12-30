import { Download, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'default' | 'compact';
  showFallbackAlways?: boolean;
}

export function PWAInstallButton({
  variant = 'default',
  showFallbackAlways = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const baseClass =
    variant === 'compact'
      ? 'inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-white/[0.12] whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0a0d0e] transition hover:bg-white/90 whitespace-nowrap shrink-0 cursor-pointer';

  const handleAction = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  if (!isInstallable && !isIOS && !showFallbackAlways) {
    return null;
  }

  return (
    <>
      <button type="button" onClick={handleAction} className={baseClass}>
        <Download className="h-4 w-4 shrink-0" />
        <span>{isIOS ? 'Installer sur iOS' : 'Installer l’app'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="animate-modal-in w-full max-w-md rounded-2xl border border-white/12 bg-[#111618] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="pwa-guide-title" className="font-display text-2xl font-bold tracking-tight">
                  Installer MÉDITONS ENSEMBLE
                </h3>
                <p className="mt-1 text-sm text-white/65">
                  Ajoutez l’application sur votre écran d’accueil pour un accès rapide hors ligne.
                </p>
              </div>
              <button
                type="button"
                aria-label="Fermer le guide d’installation"
                onClick={() => setShowGuide(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-white/70 transition hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-3 text-sm text-white/85">
                <li className="flex gap-3">
                  <span className="font-semibold text-emerald-300 tabular-nums">1.</span>
                  <span>
                    Touchez le bouton <strong className="inline-flex items-center gap-1 text-white"><Share className="h-3.5 w-3.5" /> Partager</strong> dans la barre de Safari.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-semibold text-emerald-300 tabular-nums">2.</span>
                  <span>
                    Faites défiler vers le bas puis choisissez <strong className="text-white">Sur l’écran d’accueil</strong>.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-semibold text-emerald-300 tabular-nums">3.</span>
                  <span>
                    Validez avec <strong className="text-white">Ajouter</strong> pour ouvrir MÉDITONS ENSEMBLE comme une app native.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-5 space-y-3 text-sm text-white/85">
                <li className="flex gap-3">
                  <span className="font-semibold text-emerald-300 tabular-nums">1.</span>
                  <span>
                    Dans Chrome, Edge ou Brave, ouvrez le menu du navigateur ou cliquez sur l’icône d’installation dans la barre d’adresse.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-semibold text-emerald-300 tabular-nums">2.</span>
                  <span>
                    Sélectionnez <strong className="text-white">Installer l’application</strong> ou <strong className="text-white">Ajouter à l’écran d’accueil</strong>.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-semibold text-emerald-300 tabular-nums">3.</span>
                  <span>
                    Toutes les 365 méditations de 2027 seront disponibles même sans connexion internet.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full rounded-full bg-white py-2.5 text-sm font-semibold text-[#0a0d0e] transition hover:bg-white/90 cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
}
