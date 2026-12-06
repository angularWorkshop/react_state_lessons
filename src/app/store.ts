import { configureStore } from '@reduxjs/toolkit';

import { booksApi } from '../services/books-api';

export function makeStore() {
  return configureStore({
    reducer: { [booksApi.reducerPath]: booksApi.reducer },
    // Without the middleware there is no cache lifetime, no refetch and no polling.
    middleware: (getDefault) => getDefault().concat(booksApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
