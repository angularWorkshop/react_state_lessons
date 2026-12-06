import type { ReactElement, ReactNode } from 'react';

// TODO: until the store reports `hasHydrated`, render <p role="status">Loading settings…</p>
// instead of the children: the defaults are not the user's real settings yet.
export function HydrationGate({ children }: { children: ReactNode }): ReactElement {
  return <>{children}</>;
}
