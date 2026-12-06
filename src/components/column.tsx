import { useState, type FormEvent, type ReactElement } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { selectColumnCards } from '../store/board-selectors';
import { useBoardStore } from '../store/board-store';
import { COLUMN_IDS, type ColumnId } from '../store/board-types';

export function Column({ columnId }: { columnId: ColumnId }): ReactElement {
  const [draft, setDraft] = useState('');
  const title = useBoardStore((state) => state.columns[columnId].title);
  const cards = useBoardStore(useShallow(selectColumnCards(columnId)));
  const addCard = useBoardStore((state) => state.addCard);
  const moveCard = useBoardStore((state) => state.moveCard);
  const removeCard = useBoardStore((state) => state.removeCard);

  const position = COLUMN_IDS.indexOf(columnId);
  const left = COLUMN_IDS[position - 1];
  const right = COLUMN_IDS[position + 1];

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    addCard(columnId, draft);
    setDraft('');
  }

  return (
    <section aria-label={title}>
      <h2>
        {title} ({cards.length})
      </h2>
      <ul>
        {cards.map((card) => (
          <li key={card.id} className="row">
            {card.title}
            {left && (
              <button type="button" aria-label={`Move ${card.title} left`} onClick={() => moveCard(card.id, left)}>
                ←
              </button>
            )}
            {right && (
              <button type="button" aria-label={`Move ${card.title} right`} onClick={() => moveCard(card.id, right)}>
                →
              </button>
            )}
            <button type="button" onClick={() => removeCard(card.id)}>
              Delete {card.title}
            </button>
          </li>
        ))}
      </ul>
      <form className="row" onSubmit={handleSubmit}>
        <input aria-label={`New card in ${title}`} value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="submit">Add to {title}</button>
      </form>
    </section>
  );
}
