import type { ReactElement } from 'react';

import { Column } from './components/column';
import { selectCardCount } from './store/board-selectors';
import { useBoardStore } from './store/board-store';
import { COLUMN_IDS } from './store/board-types';

export function App(): ReactElement {
  const total = useBoardStore(selectCardCount);

  return (
    <main className="page">
      <h1>Kanban</h1>
      <p className="muted">Cards: {total}</p>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        {COLUMN_IDS.map((id) => (
          <Column key={id} columnId={id} />
        ))}
      </div>
    </main>
  );
}
