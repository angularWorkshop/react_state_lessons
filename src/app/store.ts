import { combineSlices, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

import { booksSlice } from '../features/books/books-slice';
import { addPreferencesListener } from '../features/preferences/preferences-listener';
import { preferencesSlice } from '../features/preferences/preferences-slice';

const rootReducer = combineSlices(booksSlice, preferencesSlice);

export type RootState = ReturnType<typeof rootReducer>;

// A pure factory: every call builds a new store with its own middleware and listeners.
// No module-level store, no global side effects (setupListeners, window events) — those belong to App.
export function makeStore(preloadedState?: Partial<RootState>) {
  const listenerMiddleware = createListenerMiddleware();

  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listenerMiddleware.middleware),
  });

  addPreferencesListener(listenerMiddleware.startListening.withTypes<RootState, AppDispatch>());

  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
