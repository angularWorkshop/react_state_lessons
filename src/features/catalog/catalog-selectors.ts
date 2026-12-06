import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';

export const selectProducts = (state: RootState) => state.catalog.products;
export const selectSearch = (state: RootState) => state.catalog.search;
export const selectCategory = (state: RootState) => state.catalog.category;
export const selectSortByPrice = (state: RootState) => state.catalog.sortByPrice;

// Input selectors only read from the state. All the work happens in the result function.
export const selectVisibleProducts = createSelector(
  [selectProducts, selectSearch, selectCategory, selectSortByPrice],
  (products, search, category, sortByPrice) => {
    const query = search.trim().toLowerCase();
    const found = products.filter(
      (product) =>
        product.inStock &&
        (category === 'all' || product.category === category) &&
        product.title.toLowerCase().includes(query),
    );
    // `found` is a fresh array, so sorting it in place does not touch the state.
    return sortByPrice ? found.sort((a, b) => a.price - b.price) : found;
  },
);

export const selectCategories = createSelector([selectProducts], (products) =>
  Array.from(new Set(products.map((product) => product.category))),
);
