import { createSelector } from '@reduxjs/toolkit';

import type { Product } from '../../api/shop-api';
import type { RootState } from '../../app/store';
import type { SortOrder } from './catalog-slice';

export const selectProducts = (state: RootState) => state.catalog.items;
export const selectQuery = (state: RootState) => state.catalog.query;
export const selectCategory = (state: RootState) => state.catalog.category;
export const selectSort = (state: RootState) => state.catalog.sort;

function sortProducts(products: Product[], sort: SortOrder): Product[] {
  if (sort === 'featured') return products;
  const direction = sort === 'price-asc' ? 1 : -1;
  // sort() works in place, and `products` may be the array from the state: sort a copy.
  return [...products].sort((a, b) => (a.price - b.price) * direction);
}

// Memoized: the same state gives the same array, so useAppSelector does not re-render on unrelated actions.
export const selectVisibleProducts = createSelector(
  [selectProducts, selectQuery, selectCategory, selectSort],
  (items, query, category, sort) => {
    const needle = query.trim().toLowerCase();
    const filtered =
      needle || category !== 'all'
        ? items.filter(
            (product) =>
              (category === 'all' || product.category === category) && product.title.toLowerCase().includes(needle),
          )
        : items;
    return sortProducts(filtered, sort);
  },
);
