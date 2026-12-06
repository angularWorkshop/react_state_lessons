import { useState, type ReactElement } from 'react';

import { INITIAL_BOARD } from './board/data';
import { ColumnView } from './components/column-view';

// TODO: clicking a checkbox does nothing on screen, "Move" buttons do nothing,
// and ColumnView is wrapped in memo but still re-renders for every change.
// Update the board through the functions from ./board/with-immer.
export function App(): ReactElement {
  const [board, setBoard] = useState(INITIAL_BOARD);

  function handleToggle(cardId: string, itemId: string): void {
    for (const column of board.columns) {
      for (const card of column.cards) {
        if (card.id === cardId) {
          const item = card.checklist.find((current) => current.id === itemId);
          if (item) {
            item.done = !item.done;
          }
        }
      }
    }
    setBoard(board);
  }

  function handleMove(cardId: string, toColumnId: string): void {
    void cardId;
    void toColumnId;
  }

  return (
    <main className="page">
      <h1>Board</h1>
      {board.columns.map((column) => (
        <ColumnView
          key={column.id}
          column={column}
          targets={board.columns.map(({ id, title }) => ({ id, title }))}
          onToggle={handleToggle}
          onMove={handleMove}
        />
      ))}
    </main>
  );
}
