import type { ReactElement } from 'react';

import type { Category } from '../../api/shop-api';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { itemAdded } from '../cart/cart-slice';
import { selectCategory, selectQuery, selectSort, selectVisibleProducts } from './catalog-selectors';
import { categoryChanged, filtersReset, queryChanged, sortChanged, type SortOrder } from './catalog-slice';

export function ProductList(): ReactElement {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectVisibleProducts);
  const query = useAppSelector(selectQuery);
  const category = useAppSelector(selectCategory);
  const sort = useAppSelector(selectSort);

  return (
    <section aria-label="Catalog">
      <div className="filters">
        <input aria-label="Search products" value={query} onChange={(event) => dispatch(queryChanged(event.target.value))} />
        <select
          aria-label="Category"
          value={category}
          onChange={(event) => dispatch(categoryChanged(event.target.value as Category | 'all'))}
        >
          <option value="all">All</option>
          <option value="books">Books</option>
          <option value="games">Games</option>
          <option value="music">Music</option>
        </select>
        <select aria-label="Sort" value={sort} onChange={(event) => dispatch(sortChanged(event.target.value as SortOrder))}>
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
        <button type="button" onClick={() => dispatch(filtersReset())}>
          Reset filters
        </button>
      </div>

      {products.length === 0 ? (
        <p className="muted">Nothing found</p>
      ) : (
        <ul aria-label="Products">
          {products.map((product) => (
            <li key={product.id} className="row">
              <span>
                {product.title} — ${product.price}
              </span>
              <button type="button" aria-label={`Add ${product.title} to cart`} onClick={() => dispatch(itemAdded(product))}>
                Add
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
