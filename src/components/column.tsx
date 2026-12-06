import { useState, type FormEvent, type ReactElement } from 'react';

import { useBoardStore } from '../store/board-store';
import { COLUMN_IDS, type Card, type ColumnId } from '../store/board-types';

// TODO: read the column title and its cards from the store.
// selectColumnCards(columnId) builds a new array on every call: subscribe so that the column
// re-renders only when ITS cards change, not when another column does.
export function Column({ columnId }: { columnId: ColumnId }): ReactElement {
  const [draft, setDraft] = useState('');
  const { columns, addCard, moveCard, removeCard } = useBoardStore();
  const title = columns[columnId].title;
  const cards: Card[] = [];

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
