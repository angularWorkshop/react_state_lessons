import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { todosSlice } from '../features/todos/todos-slice';

const rootReducer = combineSlices(todosSlice);

export type RootState = ReturnType<typeof rootReducer>;

// A factory instead of a singleton: every test (and every SSR request) gets a fresh store.
export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
