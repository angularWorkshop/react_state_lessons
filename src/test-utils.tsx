import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';

import { createChecklistStore, type ChecklistStore } from './store/checklist-store';

interface RenderOptions {
  initialItems?: string[];
  store?: ChecklistStore;
}

// TODO: test helpers. The course tests use them, so they have to really work.
// renderWithChecklist(ui, { initialItems?, store? }):
//   renders `ui` inside its own ChecklistProvider and returns everything render() returns plus `store` —
//   the store that drives the rendered tree (the one from options, or a fresh one from initialItems).
export function renderWithChecklist(ui: ReactElement, options: RenderOptions = {}): RenderResult & { store: ChecklistStore } {
  const store = options.store ?? createChecklistStore(options.initialItems);
  return { ...render(ui), store };
}

// TODO: global stores created with `create` live as long as the module, so state leaks from one test
// into the next. Bring useUiStore (src/store/ui-store.ts) back to its initial state; its actions must keep working.
export function resetGlobalStores(): void {}
