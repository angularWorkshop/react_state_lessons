import { useState, type ReactElement } from 'react';

import type { Item } from '../server/shopping-backend';
import { useDeleteItemMutation, useGetItemsQuery, useToggleItemMutation } from '../services/shopping-api';

export function ShoppingList({ listId }: { listId: string }): ReactElement {
  const { data: items, isLoading } = useGetItemsQuery(listId);
  const [toggleItem] = useToggleItemMutation();
  const [deleteItem] = useDeleteItemMutation();
  const [error, setError] = useState<string | null>(null);

  function handleToggle(item: Item): void {
    setError(null);
    // The cache is patched inside onQueryStarted; the component only reports a failure.
    toggleItem({ listId, id: item.id, checked: !item.checked })
      .unwrap()
      .catch(() => setError(`Could not update ${item.name}`));
  }

  function handleDelete(item: Item): void {
    setError(null);
    deleteItem({ listId, id: item.id })
      .unwrap()
      .catch(() => setError(`Could not delete ${item.name}`));
  }

  return (
    <section aria-label={`${listId} list`}>
      <h2>{listId}</h2>
      {isLoading ? <p>Loading…</p> : null}
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : null}
      <ul>
        {items?.map((item) => (
          <li key={item.id}>
            <label>
              <input type="checkbox" checked={item.checked} onChange={() => handleToggle(item)} />
              {item.name}
            </label>{' '}
            <button type="button" aria-label={`Delete ${item.name}`} onClick={() => handleDelete(item)}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
