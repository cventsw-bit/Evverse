import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(readable);
      if (parsed && typeof parsed.error === 'string') {
        readable = parsed.error;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-light-surface text-light-on-surface font-body flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col items-center text-center gap-4 shadow-lg">
            <span className="w-12 h-12 rounded-full bg-light-error-container text-light-error flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-[20px] font-bold text-light-on-surface">
                Something went wrong
              </h1>
              <p className="font-body text-[13px] text-light-on-surface-variant break-words">
                {this.state.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary px-6 py-2.5 font-label text-[13px] font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reload Evverse</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
