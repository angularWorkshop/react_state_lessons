import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type ReactElement } from 'react';

import { normalizeFilters, productKeys } from '../api/product-keys';
import { productsApi, type Category } from '../api/products';

const CATEGORIES: Category[] = ['all', 'books', 'games'];

interface ProductCatalogProps {
  onSelect: (id: number) => void;
}

export function ProductCatalog({ onSelect }: ProductCatalogProps): ReactElement {
  const [category, setCategory] = useState<Category>('all');
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  // The key and the request are built from the same normalized object,
  // so "Chess" and " chess " are one cache entry and one request.
  const filters = normalizeFilters({ category, search });

  const { data, isPending, isPlaceholderData } = useQuery({
    queryKey: productKeys.list(filters),
    queryFn: () => productsApi.list(filters),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });

  return (
    <section>
      <div className="row" role="group" aria-label="Category">
        {CATEGORIES.map((value) => (
          <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}>
            {value}
          </button>
        ))}
        <button type="button" onClick={() => void queryClient.invalidateQueries({ queryKey: productKeys.lists() })}>
          Refresh list
        </button>
      </div>

      <label className="row">
        Search
        <input value={search} onChange={(event) => setSearch(event.target.value)} />
      </label>

      {isPending ? <p>Loading…</p> : null}
      {isPlaceholderData ? <p className="muted">Updating…</p> : null}
      {data && data.length === 0 && !isPlaceholderData ? <p>No products</p> : null}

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
