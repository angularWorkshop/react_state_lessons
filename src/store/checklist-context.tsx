import type { ReactElement, ReactNode } from 'react';

import { createChecklistStore, type ChecklistState, type ChecklistStore } from './checklist-store';

interface ChecklistProviderProps {
  initialItems?: string[];
  /** A ready store (tests pass their own); otherwise one is created from `initialItems`. */
  store?: ChecklistStore;
  children: ReactNode;
}

// TODO: put a checklist store into React context.
// - the provider uses `store` if it is given, otherwise creates one from `initialItems`,
//   exactly once per mounted provider (a re-render with new initialItems keeps the list)
// - useChecklistStore() returns the store from the nearest provider and throws
//   new Error('useChecklist must be used inside <ChecklistProvider>') without one
// - useChecklist(selector) subscribes to that store through the selector, like a store hook does
export function ChecklistProvider({ children }: ChecklistProviderProps): ReactElement {
  return <>{children}</>;
}

export function useChecklistStore(): ChecklistStore {
  return createChecklistStore();
}

export function useChecklist<T>(selector: (state: ChecklistState) => T): T {
  return selector(useChecklistStore().getState());
}
