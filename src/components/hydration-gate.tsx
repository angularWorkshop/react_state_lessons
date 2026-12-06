import type { ReactElement, ReactNode } from 'react';

import { usePrefsStore } from '../store/prefs-store';

// Until the saved prefs are loaded, the defaults are not the user's real settings:
// rendering them would flash the wrong theme and an empty bookmark list.
export function HydrationGate({ children }: { children: ReactNode }): ReactElement {
  const hasHydrated = usePrefsStore((state) => state.hasHydrated);

  if (!hasHydrated) {
    return <p role="status">Loading settings…</p>;
  }
  return <>{children}</>;
}
