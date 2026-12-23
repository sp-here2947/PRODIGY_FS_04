import { Component, type ErrorInfo, type ReactNode } from 'react';
import { PetalieMark, TinyCat } from './illustrations';
import { buttonClasses } from './ui';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Last-resort safety net so a rendering error never leaves a blank white page.
 * The full error is logged to the console for debugging.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Petalie hit an unexpected error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="paper flex min-h-dvh flex-col items-center justify-center px-5 py-12 text-center">
        <div className="relative w-full max-w-md rounded-[34px] border border-white/90 bg-cream/95 px-6 py-9 shadow-soft sm:px-9">
          <TinyCat className="mx-auto h-12 w-12 rotate-[-6deg]" />
          <div className="mt-4 flex items-center justify-center gap-2">
            <PetalieMark className="h-8 w-8" />
            <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-plum">Petalie</span>
          </div>
          <h1 className="mt-4 font-display text-[1.7rem] font-semibold leading-tight tracking-[-0.025em] text-plum">
            Oh petals — something slipped.
          </h1>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-plum-500">
            An unexpected error interrupted this page. Your chats are safe. Try reloading, or head back to the
            front door.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button type="button" onClick={() => window.location.reload()} className={buttonClasses('primary', 'md')}>
              Reload the page
            </button>
            <a href="/" className={buttonClasses('secondary', 'md')}>
              Back to home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
