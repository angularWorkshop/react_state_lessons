import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';

export interface FallbackProps {
  error: Error;
  reset: () => void;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: (props: FallbackProps) => ReactNode;
  /** Called before the boundary renders its children again. */
  onReset?: () => void;
  /** When any of these values changes, a caught error is dropped automatically. */
  resetKeys?: unknown[];
}

interface ErrorBoundaryState {
  error: Error | null;
}

const changed = (a: unknown[] = [], b: unknown[] = []) =>
  a.length !== b.length || a.some((value, index) => !Object.is(value, b[index]));

// React still has no hook for this: an error boundary is a class component.
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // A real app would report the error here.
  }

  componentDidUpdate(previous: ErrorBoundaryProps, previousState: ErrorBoundaryState): void {
    // previousState.error !== null: the error was already on screen before this update.
    // Otherwise the very update that changed the keys (say, a new userId) and broke the child
    // would reset the boundary at once, and the error would never be shown.
    if (this.state.error && previousState.error !== null && changed(previous.resetKeys, this.props.resetKeys)) {
      this.reset();
    }
  }

  reset = (): void => {
    this.props.onReset?.();
    this.setState({ error: null });
  };

  render(): ReactNode {
    if (this.state.error) {
      return this.props.fallback({ error: this.state.error, reset: this.reset });
    }
    return this.props.children;
  }
}

interface QueryBoundaryProps {
  children: ReactNode;
  loading: ReactNode;
  resetKeys?: unknown[];
}

// Suspense for "loading", ErrorBoundary for "failed", and QueryErrorResetBoundary so that
// failed queries are fetched again after a reset instead of throwing the cached error at once.
export function QueryBoundary({ children, loading, resetKeys }: QueryBoundaryProps): ReactNode {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          resetKeys={resetKeys}
          fallback={({ error, reset: retry }) => (
            <div role="alert" className="error">
              <p>Something went wrong: {error.message}</p>
              <button type="button" onClick={retry}>
                Try again
              </button>
            </div>
          )}
        >
          <Suspense fallback={loading}>{children}</Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
