import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

// TODO: import appReset and categoryRemoved; the filter has to react to both.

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
  // TODO: extraReducers
  //   - categoryRemoved: if the filter points to the removed category, go back to 'all'
  //   - appReset: back to the initial state
});

export const { categoryFilterChanged } = filtersSlice.actions;
