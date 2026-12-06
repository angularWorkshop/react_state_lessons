import { createContext, useContext, useState, type ReactElement, type ReactNode } from 'react';
import { useStore } from 'zustand';

import { createChecklistStore, type ChecklistState, type ChecklistStore } from './checklist-store';

// The context carries the store object, not its state: the value never changes,
// so the provider does not re-render its consumers. Subscriptions go through useStore.
const ChecklistContext = createContext<ChecklistStore | null>(null);

interface ChecklistProviderProps {
  initialItems?: string[];
  /** A ready store (tests pass their own); otherwise one is created from `initialItems`. */
  store?: ChecklistStore;
  children: ReactNode;
}

export function ChecklistProvider({ initialItems, store, children }: ChecklistProviderProps): ReactElement {
  // Lazy initial state: the store is created once per mounted provider. New `initialItems`
  // on a later render are ignored; remount the provider with a new `key` to start over.
  const [ownStore] = useState(() => store ?? createChecklistStore(initialItems));
  return <ChecklistContext.Provider value={ownStore}>{children}</ChecklistContext.Provider>;
}

export function useChecklistStore(): ChecklistStore {
  const store = useContext(ChecklistContext);
  if (!store) {
    throw new Error('useChecklist must be used inside <ChecklistProvider>');
  }
  return store;
}

export function useChecklist<T>(selector: (state: ChecklistState) => T): T {
  return useStore(useChecklistStore(), selector);
}
