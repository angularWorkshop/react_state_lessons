// TODO: find and fix. The shop works at first sight, but the tests show several bugs in the slices
// and selectors (this file, catalog-selectors.ts and cart-slice.ts). Read the failing tests first.
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { PRODUCTS, type Category, type Product } from '../../api/shop-api';

export type SortOrder = 'featured' | 'price-asc' | 'price-desc';

export interface CatalogState {
  items: Product[];
  query: string;
  category: Category | 'all';
  sort: SortOrder;
}

const initialState: CatalogState = { items: PRODUCTS, query: '', category: 'all', sort: 'featured' };

export const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    queryChanged(state, action: PayloadAction<string>) {
      state.query = action.payload;
    },
    categoryChanged(state, action: PayloadAction<Category | 'all'>) {
      state.category = action.payload;
    },
    sortChanged(state, action: PayloadAction<SortOrder>) {
      state.sort = action.payload;
    },
    filtersReset(state) {
      return { ...state, query: initialState.query, category: initialState.category };
    },
  },
});

export const { queryChanged, categoryChanged, sortChanged, filtersReset } = catalogSlice.actions;
