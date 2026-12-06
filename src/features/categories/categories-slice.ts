import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

import { appReset } from '../../app/actions';

export interface Category {
  id: string;
  name: string;
}

export interface CategoriesState {
  items: Category[];
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food' },
  { id: 'transport', name: 'Transport' },
];

const initialState: CategoriesState = { items: DEFAULT_CATEGORIES };

export const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    categoryAdded: {
      reducer(state, action: PayloadAction<Category>) {
        // TODO: skip blank names and names that already exist (case-insensitive)
        state.items.push(action.payload);
      },
      prepare(name: string) {
        // TODO: trim the name
        return { payload: { id: nanoid(), name } };
      },
    },
    categoryRemoved(state, action: PayloadAction<string>) {
      // TODO: an unknown id must not produce a new state (hint: findIndex + splice)
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(appReset, (state) => {
      // TODO: this compiles but resets nothing. Why? Fix it.
      state = initialState;
    });
  },
});

export const { categoryAdded, categoryRemoved } = categoriesSlice.actions;
