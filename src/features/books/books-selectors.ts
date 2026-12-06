import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';

// TODO: replace the hand-written selectors with the adapter ones:
//   export const { selectAll: selectAllBooks, selectById: selectBookById, ... } =
//     booksAdapter.getSelectors((state: RootState) => state.books);
export const selectAllBooks = (state: RootState) => state.books.ids.map((isbn) => state.books.entities[isbn]!);
export const selectBookById = (state: RootState, isbn: string) => state.books.entities[isbn];
export const selectBookIds = (state: RootState) => state.books.ids;
export const selectBookEntities = (state: RootState) => state.books.entities;
export const selectBookCount = (_state: RootState) => 0;

export const selectFilter = (state: RootState) => state.books.filter;
export const selectLoadStatus = (state: RootState) => state.books.loadStatus;

// TODO: memoize with createSelector. With the 'all' filter return the ids array from the state as is,
//       so editing a book does not produce a new list of ids.
export const selectVisibleBookIds = (state: RootState): string[] =>
  selectAllBooks(state)
    .filter((book) => state.books.filter === 'all' || book.status === state.books.filter)
    .map((book) => book.isbn);

