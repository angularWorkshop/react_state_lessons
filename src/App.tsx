import { useEffect, useState, type ReactElement } from 'react';

import { filterProducts, sortProducts } from './filter-products';
import { PRODUCTS, type Product, type SortBy } from './products';

// TODO: this component keeps copies of data that can be computed from the user's input.
// Keep only what the user typed, checked, picked and clicked; compute everything else during render.
export function App(): ReactElement {
  const [query, setQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortBy>('featured');
  const [visible, setVisible] = useState<Product[]>(PRODUCTS);
  const [count, setCount] = useState(PRODUCTS.length);
  const [selected, setSelected] = useState<Product | null>(null);

  useEffect(() => {
    const next = sortProducts(filterProducts(PRODUCTS, query, inStockOnly), sortBy);
    setVisible(next);
    setCount(next.length);
  }, [query, sortBy]);

  // Hide the details when the selected product is filtered out.
  useEffect(() => {
    if (selected && !visible.includes(selected)) {
      setSelected(null);
    }
  }, [visible, selected]);

  function resetFilters(): void {
    setQuery('');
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
        <button type="button" onClick={resetFilters}>
          Reset filters
        </button>
      </div>

      <p>
        Showing {count} of {PRODUCTS.length}
      </p>

      {visible.length === 0 ? (
        <p>No products found</p>
      ) : (
        <ul aria-label="Products">
          {visible.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                aria-pressed={product.id === selected?.id}
                onClick={() => setSelected(product)}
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
