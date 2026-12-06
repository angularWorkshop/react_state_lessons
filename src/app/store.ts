import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { booksSlice } from '../features/books/books-slice';
import { preferencesSlice } from '../features/preferences/preferences-slice';

const rootReducer = combineSlices(booksSlice, preferencesSlice);

export type RootState = ReturnType<typeof rootReducer>;

// TODO: turn this into a factory that tests can rely on.
//  - every call returns a new store; `preloadedState` (partial) is applied, the other slices keep their defaults;
//  - every store gets its own listener middleware (createListenerMiddleware inside the function, added with
//    .prepend), and the preferences listener is registered on it:
//      addPreferencesListener(listenerMiddleware.startListening.withTypes<RootState, AppDispatch>())
//    (import it from '../features/preferences/preferences-listener');
//  - no global side effects here: no setupListeners, no window listeners. App.tsx takes care of those.
export function makeStore(preloadedState?: Partial<RootState>) {
  void preloadedState;
  return configureStore({ reducer: rootReducer });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
