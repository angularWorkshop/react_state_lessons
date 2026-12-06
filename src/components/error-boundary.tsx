import { Component, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  fallback: (error: unknown, reset: () => void) => ReactNode;
  // When any of these values changes, the boundary clears the error by itself.
  resetKeys?: readonly unknown[];
};

type State = { hasError: boolean; error: unknown };

// TODO: catch render errors of the children (getDerivedStateFromError), render
// fallback(error, reset) instead, and clear the error when resetKeys change (by value).
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  render(): ReactNode {
    return this.props.children;
  }
}
