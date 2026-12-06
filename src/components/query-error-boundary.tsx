import { Component, Suspense, type ReactNode } from 'react';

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

// TODO: finish the error boundary.
//   - reset() must call onReset before rendering the children again;
//   - when resetKeys change (compare element by element with Object.is), drop the error by itself.
//     Careful: the same update that changed the keys may be the one that broke the child.
//     Reset only an error that was already on screen before this update.
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  reset = (): void => {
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

// TODO: after "Try again" a failed query must be fetched again, not throw its cached error at once.
// Wrap the boundary in QueryErrorResetBoundary and connect its `reset` to the boundary's onReset.
// Pass resetKeys through.
export function QueryBoundary({ children, loading }: QueryBoundaryProps): ReactNode {
  return (
    <ErrorBoundary
      fallback={({ error, reset }) => (
        <div role="alert" className="error">
          <p>Something went wrong: {error.message}</p>
          <button type="button" onClick={reset}>
            Try again
          </button>
        </div>
      )}
    >
      <Suspense fallback={loading}>{children}</Suspense>
    </ErrorBoundary>
  );
}
