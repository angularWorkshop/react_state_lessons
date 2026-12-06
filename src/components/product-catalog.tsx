import { useQuery } from '@tanstack/react-query';
import { useState, type ReactElement } from 'react';

import { productKeys } from '../api/product-keys';
import { productsApi, type Category } from '../api/products';

const CATEGORIES: Category[] = ['all', 'books', 'games'];

interface ProductCatalogProps {
  onSelect: (id: number) => void;
}

export function ProductCatalog({ onSelect }: ProductCatalogProps): ReactElement {
  const [category, setCategory] = useState<Category>('all');
  const [search, setSearch] = useState('');

  // TODO: the key must contain everything the request depends on, and the request must use
  // exactly the same (normalized) filters as the key.
  // TODO: a list loaded less than a minute ago is not requested again (staleTime: 60_000).
  // TODO: while the next list loads, keep the previous one on screen (placeholderData: keepPreviousData)
  // and show "Updating…" (isPlaceholderData).
  const { data, isPending } = useQuery({
    queryKey: productKeys.lists(),
    queryFn: () => productsApi.list({ category, search }),
  });

  return (
    <section>
      <div className="row" role="group" aria-label="Category">
        {CATEGORIES.map((value) => (
          <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>
            {value}
          </button>
        ))}
        {/* TODO: invalidate every product list (and nothing else) through useQueryClient(). */}
        <button type="button">Refresh list</button>
      </div>

      <label className="row">
        Search
        <input value={search} onChange={(event) => setSearch(event.target.value)} />
      </label>

      {isPending ? <p>Loading…</p> : null}
      {/* TODO: "No products" for an empty result (but not while the old list is a placeholder). */}

      <ul aria-label="Products">
        {data?.map((product) => (
          <li key={product.id}>
            <button type="button" onClick={() => onSelect(product.id)}>
              {product.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
