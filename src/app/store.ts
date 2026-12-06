import { configureStore } from '@reduxjs/toolkit';

import { notesApi } from '../services/notes-api';

export function makeStore() {
  return configureStore({
    reducer: { [notesApi.reducerPath]: notesApi.reducer },
    // The middleware runs the cache lifetime, refetching and tag invalidation.
    middleware: (getDefault) => getDefault().concat(notesApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
