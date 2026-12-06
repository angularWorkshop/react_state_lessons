import { memo, type ReactElement } from 'react';

import type { Column } from '../board/types';
import { trackRender } from '../render-tracker';

export interface ColumnViewProps {
  column: Column;
  targets: { id: string; title: string }[];
  onToggle: (cardId: string, itemId: string) => void;
  onMove: (cardId: string, toColumnId: string) => void;
}

// memo skips the render when every prop is the same reference as last time.
// That only helps if the parent keeps untouched columns and callbacks stable.
export const ColumnView = memo(function ColumnView({ column, targets, onToggle, onMove }: ColumnViewProps): ReactElement {
  trackRender(`column:${column.id}`);

  return (
    <section aria-label={column.title} className="card">
      <h2>{column.title}</h2>
      {column.cards.length === 0 && <p className="muted">No cards</p>}
      {column.cards.map((card) => {
        const done = card.checklist.filter((item) => item.done).length;
        return (
          <article key={card.id} aria-label={card.title}>
            <h3>{card.title}</h3>
            {card.labels.length > 0 && <p className="muted">{card.labels.join(', ')}</p>}
            {card.checklist.length > 0 && (
              <p>
                {done}/{card.checklist.length} done
              </p>
            )}
            {card.checklist.map((item) => (
              <label key={item.id}>
                <input type="checkbox" checked={item.done} onChange={() => onToggle(card.id, item.id)} />
                {item.text}
              </label>
            ))}
            <div className="row">
              {targets
                .filter((target) => target.id !== column.id)
                .map((target) => (
                  <button key={target.id} type="button" onClick={() => onMove(card.id, target.id)}>
                    Move {card.title} to {target.title}
                  </button>
                ))}
            </div>
          </article>
        );
      })}
    </section>
  );
});
