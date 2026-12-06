import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { booksSlice } from '../features/books/books-slice';

const rootReducer = combineSlices(booksSlice);

export type RootState = ReturnType<typeof rootReducer>;

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
