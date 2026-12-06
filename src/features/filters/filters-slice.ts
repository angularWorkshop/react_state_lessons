import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { appReset } from '../../app/actions';
import { categoryRemoved } from '../categories/categories-slice';

// 'all', 'uncategorized' or a category id
export type CategoryFilter = string;

export interface FiltersState {
  category: CategoryFilter;
}

const initialState: FiltersState = { category: 'all' };

export const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    categoryFilterChanged(state, action: PayloadAction<CategoryFilter>) {
      state.category = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(categoryRemoved, (state, action) => {
        if (state.category === action.payload) state.category = 'all';
      })
      .addCase(appReset, () => initialState);
  },
});

export const { categoryFilterChanged } = filtersSlice.actions;
