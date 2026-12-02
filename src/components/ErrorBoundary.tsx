import React from 'react';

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
    const raw = error?.message ?? '';
    const looksInternal =
      raw.startsWith('{') ||
      raw.includes('authInfo') ||
      raw.includes('FirebaseError') ||
      raw.length > 180;
    return {
      hasError: true,
      message: looksInternal
        ? 'An unexpected error interrupted this view. Please reload the page to continue.'
        : raw || 'An unexpected error interrupted this view. Please reload the page to continue.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Portfolio ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#050811] px-6 py-12">
          <div className="glass-panel-strong max-w-lg w-full rounded-2xl p-8">
            <p className="text-xs font-mono text-blue-400">
              Application Recovery
            </p>
            <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white">
              Something interrupted this view
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors min-h-[44px]"
            >
              Reload Portfolio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
