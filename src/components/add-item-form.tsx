import { useSetAtom } from 'jotai';
import { useState, type ReactElement } from 'react';

import { addItemAtom } from '../list-atoms';

export function AddItemForm(): ReactElement {
  const [title, setTitle] = useState('');
  const addItem = useSetAtom(addItemAtom);

  return (
    <form
      className="row"
      onSubmit={(event) => {
        event.preventDefault();
        addItem(title);
        setTitle('');
      }}
    >
      <label>
        New item <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <button type="submit">Add item</button>
    </form>
  );
}
