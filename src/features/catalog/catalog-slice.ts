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
    // Every filter field goes back to its initial value; the products stay.
    filtersReset(state) {
      state.query = initialState.query;
      state.category = initialState.category;
      state.sort = initialState.sort;
    },
  },
});

export const { queryChanged, categoryChanged, sortChanged, filtersReset } = catalogSlice.actions;
