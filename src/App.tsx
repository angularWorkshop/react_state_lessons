import { useCallback, useState, type ReactElement } from 'react';

import { INITIAL_BOARD } from './board/data';
import { moveCard, toggleChecklistItem } from './board/with-immer';
import { ColumnView } from './components/column-view';

const TARGETS = INITIAL_BOARD.columns.map(({ id, title }) => ({ id, title }));

export function App(): ReactElement {
  const [board, setBoard] = useState(INITIAL_BOARD);

  // Functional updates: the callbacks never read `board`, so they can stay the same forever.
  const handleToggle = useCallback((cardId: string, itemId: string) => {
    setBoard((current) => toggleChecklistItem(current, cardId, itemId));
  }, []);

  const handleMove = useCallback((cardId: string, toColumnId: string) => {
    setBoard((current) => moveCard(current, cardId, toColumnId));
  }, []);

  return (
    <main className="page">
      <h1>Board</h1>
      {board.columns.map((column) => (
        <ColumnView key={column.id} column={column} targets={TARGETS} onToggle={handleToggle} onMove={handleMove} />
      ))}
    </main>
  );
}
