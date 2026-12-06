import type { ReactElement } from 'react';

import { Checklist } from './components/checklist';
import { ChecklistProvider } from './store/checklist-context';
import { useUiStore } from './store/ui-store';

export function App(): ReactElement {
  const compact = useUiStore((state) => state.compact);
  const toggleCompact = useUiStore((state) => state.toggleCompact);

  return (
    <main className="page">
      <h1>Checklists</h1>
      <button type="button" aria-pressed={compact} onClick={toggleCompact}>
        Compact mode
      </button>
      <ChecklistProvider initialItems={['Passport', 'Charger']}>
        <Checklist title="Packing" />
      </ChecklistProvider>
      <ChecklistProvider initialItems={['Milk']}>
        <Checklist title="Groceries" />
      </ChecklistProvider>
    </main>
  );
}
