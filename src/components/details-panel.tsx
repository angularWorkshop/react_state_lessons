import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import type { ReactElement } from 'react';

import { itemFamily, selectedIdAtom } from '../list-atoms';
import { countRender } from '../render-counts';

function Details({ id }: { id: string }): ReactElement {
  // The panel knows only the id, so it takes the item atom from the family.
  const [item, update] = useAtom(itemFamily(id));
  const select = useSetAtom(selectedIdAtom);
  countRender('details');

  if (!item) return <p>Nothing selected</p>;

  return (
    <section>
      <h2>Editing {item.title}</h2>
      <label>
        Quantity{' '}
        <input
          type="number"
          min={1}
          value={item.qty}
          onChange={(event) => {
            const qty = Number(event.target.value);
            if (Number.isInteger(qty) && qty > 0) update({ qty });
          }}
        />
      </label>{' '}
      <button type="button" onClick={() => select(null)}>
        Close
      </button>
    </section>
  );
}

export function DetailsPanel(): ReactElement {
  const selectedId = useAtomValue(selectedIdAtom);
  return selectedId === null ? <p>Nothing selected</p> : <Details id={selectedId} />;
}
