import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

import { appReset } from '../../app/actions';
import { categoryRemoved } from '../categories/categories-slice';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  categoryId: string | null;
  // ISO string, not a Date: the state must stay serializable
  createdAt: string;
}

export interface NewExpense {
  title: string;
  amount: number;
  categoryId: string | null;
}

export interface ExpensesState {
  items: Expense[];
}

const initialState: ExpensesState = { items: [] };

export const expensesSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    expenseAdded: {
      reducer(state, action: PayloadAction<Expense>) {
        const { title, amount } = action.payload;
        if (!title || !Number.isFinite(amount) || amount <= 0) return;
        state.items.push(action.payload);
      },
      // Everything random or time-dependent is created here, when the action is created.
      // The reducer gets the same payload on every replay and stays pure.
      prepare(input: NewExpense) {
        return {
          payload: {
            id: nanoid(),
            title: input.title.trim(),
            amount: input.amount,
            categoryId: input.categoryId,
            createdAt: new Date().toISOString(),
          },
        };
      },
    },
    expenseRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // An action of another slice: expenses of a removed category become uncategorized.
      .addCase(categoryRemoved, (state, action) => {
        for (const item of state.items) {
          if (item.categoryId === action.payload) item.categoryId = null;
        }
      })
      .addCase(appReset, () => initialState);
  },
  selectors: {
    selectExpenses: (state) => state.items,
  },
});

export const { expenseAdded, expenseRemoved } = expensesSlice.actions;
export const { selectExpenses } = expensesSlice.selectors;
