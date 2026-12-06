// TODO: the catalog works, but its selectors return new arrays far more often than needed.
//       Find out why and fix it. The tests show which selector misbehaves.
import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';

export const selectProducts = (state: RootState) => state.catalog.products;
export const selectSearch = (state: RootState) => state.catalog.search;
export const selectCategory = (state: RootState) => state.catalog.category;
export const selectSortByPrice = (state: RootState) => state.catalog.sortByPrice;

const selectProductsInStock = (state: RootState) => state.catalog.products.filter((product) => product.inStock);

export const selectVisibleProducts = createSelector(
  [selectProductsInStock, selectSearch, selectCategory, selectSortByPrice],
  (products, search, category, sortByPrice) => {
    const query = search.trim().toLowerCase();
    const found = products.filter(
      (product) => (category === 'all' || product.category === category) && product.title.toLowerCase().includes(query),
    );
    return sortByPrice ? found.sort((a, b) => a.price - b.price) : found;
  },
);

export const selectCategories = (state: RootState) =>
  Array.from(new Set(selectProducts(state).map((product) => product.category)));
