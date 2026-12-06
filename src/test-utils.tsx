import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';

import { ChecklistProvider } from './store/checklist-context';
import { createChecklistStore, type ChecklistStore } from './store/checklist-store';
import { useUiStore } from './store/ui-store';

interface RenderOptions {
  initialItems?: string[];
  store?: ChecklistStore;
}

/** Renders `ui` inside its own ChecklistProvider and returns the store that drives it. */
export function renderWithChecklist(
  ui: ReactElement,
  { initialItems = [], store = createChecklistStore(initialItems) }: RenderOptions = {},
): RenderResult & { store: ChecklistStore } {
  const result = render(<ChecklistProvider store={store}>{ui}</ChecklistProvider>);
  return { ...result, store };
}

/** Global (module-level) stores survive between tests. Call this in afterEach. */
export function resetGlobalStores(): void {
  useUiStore.setState(useUiStore.getInitialState(), true);
}
