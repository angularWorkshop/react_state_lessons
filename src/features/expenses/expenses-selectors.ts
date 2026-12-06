import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { selectExpenses } from './expenses-slice';

export const selectCategories = (state: RootState) => state.categories.items;
export const selectCategoryFilter = (state: RootState) => state.filters.category;

export const selectVisibleExpenses = createSelector([selectExpenses, selectCategoryFilter], (items, category) => {
  if (category === 'all') return items;
  if (category === 'uncategorized') return items.filter((item) => item.categoryId === null);
  return items.filter((item) => item.categoryId === category);
});

export const selectVisibleTotal = createSelector([selectVisibleExpenses], (items) =>
  items.reduce((sum, item) => sum + item.amount, 0),
);
