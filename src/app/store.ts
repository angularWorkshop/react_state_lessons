import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { categoriesSlice } from '../features/categories/categories-slice';
import { expensesSlice } from '../features/expenses/expenses-slice';
import { filtersSlice } from '../features/filters/filters-slice';

const rootReducer = combineSlices(expensesSlice, categoriesSlice, filtersSlice);

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
