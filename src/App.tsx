import { useState, type ReactElement } from 'react';

import { filterProducts, sortProducts } from './filter-products';
import { PRODUCTS, type SortBy } from './products';

export function App(): ReactElement {
  // Minimal state: only what the user typed, checked, picked and clicked.
  const [query, setQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortBy>('featured');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Everything else is derived during render.
  const visible = sortProducts(filterProducts(PRODUCTS, query, inStockOnly), sortBy);
  const selected = visible.find((product) => product.id === selectedId) ?? null;
  const hasFilters = query !== '' || inStockOnly;

  function resetFilters(): void {
    setQuery('');
    setInStockOnly(false);
  }

  return (
    <main className="page">
      <h1>Product catalog</h1>

      <div className="filters">
        <input
          aria-label="Search products"
          placeholder="Search…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <label>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => setInStockOnly(event.target.checked)}
          />
          In stock only
        </label>
        <select aria-label="Sort by" value={sortBy} onChange={(event) => setSortBy(event.target.value as SortBy)}>
          <option value="featured">Featured</option>
          <option value="name">Name</option>
          <option value="price">Price</option>
        </select>
        <button type="button" onClick={resetFilters} disabled={!hasFilters}>
          Reset filters
        </button>
      </div>

      <p>
        Showing {visible.length} of {PRODUCTS.length}
      </p>

      {visible.length === 0 ? (
        <p>No products found</p>
      ) : (
        <ul aria-label="Products">
          {visible.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                aria-pressed={product.id === selectedId}
                onClick={() => setSelectedId(product.id)}
              >
                {product.name}
              </button>{' '}
              <span className="muted">${product.price}</span>
            </li>
          ))}
        </ul>
      )}

      <section aria-label="Details">
        {selected ? (
          <p>
            Selected: {selected.name}, ${selected.price}
          </p>
        ) : (
          <p className="muted">Nothing selected</p>
        )}
      </section>
    </main>
  );
}
