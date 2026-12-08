import React from 'react';
import { MatIcon } from './MatIcon';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

function extractReadableErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error || 'Unexpected error');
  const trimmed = raw.trim();
  const jsonCandidate = trimmed.startsWith('Firestore Error:')
    ? trimmed.slice('Firestore Error:'.length).trim()
    : trimmed;

  if (jsonCandidate.startsWith('{')) {
    try {
      const parsed = JSON.parse(jsonCandidate) as { error?: string };
      if (parsed?.error) {
        if (parsed.error.toLowerCase().includes('unavailable') || parsed.error.toLowerCase().includes('offline')) {
          return 'Unable to reach the cloud database right now. Please check your connection and try reloading.';
        }
        if (parsed.error.toLowerCase().includes('permission')) {
          return 'Database access was denied for this action. Please sign in with an authorized account.';
        }
        return parsed.error;
      }
    } catch {
      // Fall through to raw message
    }
  }

  return raw;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: extractReadableErrorMessage(error),
    };
  }

  override componentDidCatch(error: unknown): void {
    console.error('Application ErrorBoundary caught error:', error);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetHome = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.assign('/');
  };

  override render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#F9FAF6] text-[#142419] flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full rounded-3xl bg-white border border-slate-200/80 p-8 sm:p-10 text-center space-y-5 soft-card-shadow">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center mx-auto">
            <MatIcon className="!w-6 !h-6 !text-[24px]">warning</MatIcon>
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-semibold text-[#142419]">
              Temporary Connection Issue
            </h1>
            <p className="text-xs sm:text-sm text-[#526157] leading-relaxed">
              {this.state.errorMessage ||
                'Something interrupted this page. Please reload to restore your session.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#225D2B] hover:bg-[#194720] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <MatIcon className="!w-4 !h-4 !text-[16px]">refresh</MatIcon>
              <span>Reload Page</span>
            </button>
            <button
              type="button"
              onClick={this.handleResetHome}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-200 hover:bg-[#F2F5EE] text-[#142419] text-xs sm:text-sm font-semibold transition-colors"
            >
              <MatIcon className="!w-4 !h-4 !text-[16px]">home</MatIcon>
              <span>Return Home</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
