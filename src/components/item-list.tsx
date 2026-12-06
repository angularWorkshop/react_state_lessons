import { useAtom, useAtomValue, useSetAtom, type PrimitiveAtom } from 'jotai';
import { memo, type ReactElement } from 'react';

import { itemAtomsAtom, moveItemAtom, removeItemAtom, selectedIdAtom, type Item } from '../list-atoms';
import { countRender } from '../render-counts';

type RowProps = { itemAtom: PrimitiveAtom<Item>; isFirst: boolean; isLast: boolean };

// memo: when the list changes shape (add, remove, move), rows whose props stayed the same are skipped.
// The props are an atom (stable per item) and two booleans, so most rows stay untouched.
export const ItemRow = memo(function ItemRow({ itemAtom, isFirst, isLast }: RowProps): ReactElement {
  const [item, setItem] = useAtom(itemAtom);
  const moveItem = useSetAtom(moveItemAtom);
  const removeItem = useSetAtom(removeItemAtom);
  const select = useSetAtom(selectedIdAtom);
  countRender(item.id);

  return (
    <li className="row">
      <label>
        <input
          type="checkbox"
          checked={item.done}
          onChange={() => setItem((prev) => ({ ...prev, done: !prev.done }))}
        />{' '}
        {item.title}
      </label>
      <span className="muted">× {item.qty}</span>
      <button type="button" aria-label={`Move ${item.title} up`} disabled={isFirst} onClick={() => moveItem(itemAtom, -1)}>
        ↑
      </button>
      <button type="button" aria-label={`Move ${item.title} down`} disabled={isLast} onClick={() => moveItem(itemAtom, 1)}>
        ↓
      </button>
      <button type="button" aria-label={`Edit ${item.title}`} onClick={() => select(item.id)}>
        Edit
      </button>
      <button type="button" aria-label={`Remove ${item.title}`} onClick={() => removeItem(itemAtom)}>
        ×
      </button>
    </li>
  );
});

export function ItemList(): ReactElement {
  // Re-renders only when items are added, removed or moved: a toggle keeps the same array of atoms.
  const itemAtoms = useAtomValue(itemAtomsAtom);

  if (itemAtoms.length === 0) return <p>No items</p>;

  return (
    <ul aria-label="Items">
      {itemAtoms.map((itemAtom, index) => (
        // An atom's toString() is a unique key. The index would hand a row to another item after a removal.
        <ItemRow
          key={`${itemAtom}`}
          itemAtom={itemAtom}
          isFirst={index === 0}
          isLast={index === itemAtoms.length - 1}
        />
      ))}
    </ul>
  );
}
