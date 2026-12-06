import { configureStore } from '@reduxjs/toolkit';

// TODO: register booksApi.reducer under booksApi.reducerPath and add booksApi.middleware.
// Without the middleware RTK Query has no cache lifetime and no refetching.

export function makeStore() {
  return configureStore({
    reducer: {},
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
