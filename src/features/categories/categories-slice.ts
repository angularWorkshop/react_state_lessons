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
        const name = action.payload.name;
        if (!name) return;
        const taken = state.items.some((item) => item.name.toLowerCase() === name.toLowerCase());
        if (!taken) state.items.push(action.payload);
      },
      prepare(name: string) {
        return { payload: { id: nanoid(), name: name.trim() } };
      },
    },
    categoryRemoved(state, action: PayloadAction<string>) {
      const index = state.items.findIndex((item) => item.id === action.payload);
      // splice only when found: an unknown id must not produce a new state
      if (index !== -1) state.items.splice(index, 1);
    },
  },
  extraReducers: (builder) => {
    // Returning a value replaces the state. `state = initialState` would only rebind a local variable.
    builder.addCase(appReset, () => initialState);
  },
});

export const { categoryAdded, categoryRemoved } = categoriesSlice.actions;
