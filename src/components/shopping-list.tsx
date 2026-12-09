import type { ReactElement } from 'react';

import { useDeleteItemMutation, useGetItemsQuery, useToggleItemMutation } from '../services/shopping-api';

// TODO: a failed toggle or delete is silently ignored.
// Tell the user which item could not be updated or deleted (the texts are in the task).

export function ShoppingList({ listId }: { listId: string }): ReactElement {
  const { data: items, isLoading } = useGetItemsQuery(listId);
  const [toggleItem] = useToggleItemMutation();
  const [deleteItem] = useDeleteItemMutation();

  return (
    <section aria-label={`${listId} list`}>
      <h2>{listId}</h2>
      {isLoading ? <p>Loading…</p> : null}
      <ul>
        {items?.map((item) => (
          <li key={item.id}>
            <label>
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() => void toggleItem({ listId, id: item.id, checked: !item.checked })}
              />
              {item.name}
            </label>{' '}
            <button type="button" aria-label={`Delete ${item.name}`} onClick={() => void deleteItem({ listId, id: item.id })}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
