import type { ReactElement } from 'react';

import { PAGE_SIZE, PRODUCTS } from '../data/products';
import {
  CATEGORY_FILTERS,
  DEFAULT_PARAMS,
  selectCatalog,
  type CategoryFilter,
  type SortOrder,
} from '../url/catalog-params';
import { useCatalogParams } from '../url/use-catalog-params';

const SORT_LABELS: Record<SortOrder, string> = {
  name: 'Name',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
};

export function Catalog(): ReactElement {
  const [params, update] = useCatalogParams();
  const view = selectCatalog(PRODUCTS, params, PAGE_SIZE);

  return (
    <section>
      <div className="filters">
        <label>
          Category{' '}
          <select
            aria-label="Category"
            value={params.category}
            onChange={(event) => update({ category: event.target.value as CategoryFilter })}
          >
            {CATEGORY_FILTERS.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={params.inStock}
            onChange={(event) => update({ inStock: event.target.checked })}
          />{' '}
          In stock only
        </label>
        <label>
          Sort{' '}
          <select
            aria-label="Sort"
            value={params.sort}
            onChange={(event) => update({ sort: event.target.value as SortOrder })}
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="muted" data-testid="total">
        Found: {view.total}
      </p>

      {view.items.length === 0 ? (
        <p>
          Nothing found <button onClick={() => update(DEFAULT_PARAMS)}>Reset filters</button>
        </p>
      ) : (
        <ul aria-label="Products">
          {view.items.map((product) => (
            <li key={product.id}>
              {product.name} — ${product.price}
            </li>
          ))}
        </ul>
      )}

      <div className="row">
        <button disabled={view.page <= 1} onClick={() => update({ page: view.page - 1 })}>
          Previous
        </button>
        <span data-testid="page">
          Page {view.page} of {view.totalPages}
        </span>
        <button disabled={view.page >= view.totalPages} onClick={() => update({ page: view.page + 1 })}>
          Next
        </button>
      </div>
    </section>
  );
}
