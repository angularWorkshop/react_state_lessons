import { useAtom, useSetAtom } from 'jotai';
import type { ReactElement } from 'react';

import { itemsAtom, selectedIdAtom, type Item } from '../list-atoms';
import { countRender } from '../render-counts';

type RowProps = {
  item: Item;
  isFirst: boolean;
  isLast: boolean;
  onToggle: () => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
};

function ItemRow({ item, isFirst, isLast, onToggle, onMove, onRemove }: RowProps): ReactElement {
  const select = useSetAtom(selectedIdAtom);
  countRender(item.id); // keep this call: the tests count renders per row

  return (
    <li className="row">
      <label>
        <input type="checkbox" checked={item.done} onChange={onToggle} /> {item.title}
      </label>
      <span className="muted">× {item.qty}</span>
      <button type="button" aria-label={`Move ${item.title} up`} disabled={isFirst} onClick={() => onMove(-1)}>
        ↑
      </button>
      <button type="button" aria-label={`Move ${item.title} down`} disabled={isLast} onClick={() => onMove(1)}>
        ↓
      </button>
      <button type="button" aria-label={`Edit ${item.title}`} onClick={() => select(item.id)}>
        Edit
      </button>
      <button type="button" aria-label={`Remove ${item.title}`} onClick={onRemove}>
        ×
      </button>
    </li>
  );
}

// TODO: the whole list is subscribed to the array, so a click on one checkbox re-renders every row.
// Render one row per item atom from itemAtomsAtom; a row reads and writes its own atom
// and uses moveItemAtom / removeItemAtom. Rows must not re-render when other items change.
export function ItemList(): ReactElement {
  const [items, setItems] = useAtom(itemsAtom);

  if (items.length === 0) return <p>No items</p>;

  return (
    <ul aria-label="Items">
      {items.map((item, index) => (
        <ItemRow
          key={index}
          item={item}
          isFirst={index === 0}
          isLast={index === items.length - 1}
          onToggle={() => setItems(items.map((it) => (it.id === item.id ? { ...it, done: !it.done } : it)))}
          onMove={(direction) => {
            const target = index + direction;
            if (target < 0 || target >= items.length) return;
            const next = [...items];
            [next[index], next[target]] = [next[target]!, next[index]!];
            setItems(next);
          }}
          onRemove={() => setItems(items.filter((it) => it.id !== item.id))}
        />
      ))}
    </ul>
  );
}
