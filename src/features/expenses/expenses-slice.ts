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
        // TODO: skip a blank title and amounts that are not finite positive numbers
        state.items.push(action.payload);
      },
      prepare(input: NewExpense) {
        // TODO: generate the id with nanoid(), trim the title, set createdAt to the current time as an ISO string
        return { payload: { id: '', title: input.title, amount: input.amount, categoryId: input.categoryId, createdAt: '' } };
      },
    },
    expenseRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
  extraReducers: (_builder) => {
    // TODO: react to actions that do not belong to this slice:
    //   - categoryRemoved: expenses of the removed category get categoryId = null
    //   - appReset: back to the initial state
  },
  selectors: {
    selectExpenses: (state) => state.items,
  },
});

export const { expenseAdded, expenseRemoved } = expensesSlice.actions;
export const { selectExpenses } = expensesSlice.selectors;

