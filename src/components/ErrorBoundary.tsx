import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      let friendlyText = 'Une erreur technique a interrompu l’affichage. Rechargez la page pour reprendre votre méditation.';
      if (this.state.message.includes('insufficient permissions') || this.state.message.includes('PERMISSION_DENIED')) {
        friendlyText = 'Vous n’avez pas les autorisations nécessaires pour accéder à cette ressource.';
      }
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0a0d0e] p-6 text-white">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#111618] p-7 text-center shadow-2xl">
            <h1 className="font-display text-3xl font-extrabold text-white">
              MÉDITONS <span className="text-emerald-400">ENSEMBLE</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/70">{friendlyText}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-full bg-white px-6 py-2 text-sm font-semibold text-[#0a0d0e] transition hover:bg-white/90 cursor-pointer"
            >
              Recharger l’application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
