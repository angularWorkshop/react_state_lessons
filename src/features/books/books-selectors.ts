import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { booksAdapter } from './books-slice';

// Selectors from the adapter, bound to where the slice lives in the root state.
export const {
  selectAll: selectAllBooks,
  selectById: selectBookById,
  selectIds: selectBookIds,
  selectEntities: selectBookEntities,
  selectTotal: selectBookCount,
} = booksAdapter.getSelectors((state: RootState) => state.books);

export const selectFilter = (state: RootState) => state.books.filter;
export const selectLoadStatus = (state: RootState) => state.books.loadStatus;

// With the 'all' filter the list gets the ids array from the state itself:
// it changes only when books are added or removed, not when one book is edited.
export const selectVisibleBookIds = createSelector(
  [selectBookIds, selectBookEntities, selectFilter],
  (ids, entities, filter) => (filter === 'all' ? ids : ids.filter((isbn) => entities[isbn]!.status === filter)),
);
