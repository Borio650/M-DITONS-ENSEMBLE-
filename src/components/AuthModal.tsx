import { CalendarCheck, Lock, LogOut, ShieldCheck, X } from 'lucide-react';
import type { User } from 'firebase/auth';

interface AuthModalProps {
  user: User | null;
  isAdmin: boolean;
  hasCalendarToken: boolean;
  isSigningIn: boolean;
  notice: string | null;
  onSignIn: (forceConsent?: boolean) => void;
  onSignOut: () => void;
  onOpenAdmin: () => void;
  onClose: () => void;
}

export function GoogleSignInButton({
  label = 'Continuer avec Google',
  disabled = false,
  onClick,
}: {
  label?: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-[46px] w-full items-center justify-center gap-3 rounded-full border border-[#dadce0] bg-white px-5 py-2.5 text-sm font-semibold text-[#1f1f1f] shadow-sm transition hover:bg-[#f7f8f8] cursor-pointer disabled:opacity-60"
    >
      <svg viewBox="0 0 48 48" className="h-5 w-5 shrink-0" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </svg>
      <span>{label}</span>
    </button>
  );
}

export function AuthModal({
  user,
  isAdmin,
  hasCalendarToken,
  isSigningIn,
  notice,
  onSignIn,
  onSignOut,
  onOpenAdmin,
  onClose,
}: AuthModalProps) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-md rounded-3xl border border-white/[0.12] bg-[#111618] p-6 text-white shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="auth-modal-title" className="font-display text-3xl font-extrabold text-white">
              {user ? 'Votre compte' : 'Connexion Google'}
            </h2>
            <p className="mt-1 text-sm text-white/60">
              {user
                ? 'Vos notes et votre progression sont isolées et privées.'
                : 'Synchronisez vos notes et vos rappels Google Agenda à 7h00.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Fermer le compte"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!user ? (
          <div className="mt-6 space-y-5">
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-3">
                <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Envoi direct de vos versets bibliques et alertes push 7h00 dans <strong className="text-white">Google Agenda</strong> (avec votre autorisation).
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Journal de méditation, favoris et progression privés, synchronisés entre vos appareils.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Séparation stricte : l’<strong className="text-white">Espace Admin</strong> est réservé uniquement au compte administrateur vérifié.
                </span>
              </li>
            </ul>

            <GoogleSignInButton
              label={isSigningIn ? 'Connexion en cours…' : 'Continuer avec Google'}
              disabled={isSigningIn}
              onClick={() => onSignIn(false)}
            />

            {notice && (
              <p role="status" className="rounded-xl bg-white/[0.06] px-4 py-2.5 text-xs text-amber-200">
                {notice}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-3.5 rounded-2xl border border-white/[0.1] bg-[#0c1012] p-4">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Profil'}
                  className="h-11 w-11 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/20 font-display text-lg font-extrabold text-emerald-300">
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {user.displayName || 'Membre'}
                </p>
                <p className="truncate text-xs text-white/55">{user.email}</p>
                <p className="mt-1 text-[11px] font-medium text-emerald-300">
                  {isAdmin ? 'Administrateur · Accès complet' : 'Espace utilisateur privé'}
                </p>
              </div>
            </div>

            {!hasCalendarToken && (
              <div className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] p-4">
                <p className="text-xs leading-relaxed text-amber-100/90">
                  Pour envoyer des rappels push dans Google Agenda pendant cette session, reconnectez Google en autorisant l’agenda.
                </p>
                <div className="mt-3">
                  <GoogleSignInButton
                    label={isSigningIn ? 'Autorisation…' : 'Connecter Google Agenda'}
                    disabled={isSigningIn}
                    onClick={() => onSignIn(true)}
                  />
                </div>
              </div>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#0a0d0e] transition hover:bg-emerald-300 cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Ouvrir mon Espace Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-2 text-sm font-medium text-white/85 transition hover:bg-white/[0.12] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Se déconnecter</span>
            </button>

            {notice && (
              <p role="status" className="rounded-xl bg-white/[0.06] px-4 py-2.5 text-xs text-emerald-200">
                {notice}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
