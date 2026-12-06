import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { todosSlice } from '../features/todos/todos-slice';

const rootReducer = combineSlices(todosSlice);

export type RootState = ReturnType<typeof rootReducer>;

// TODO: turn this into a real factory. Every makeStore() call must create a NEW store
//       with configureStore({ reducer: rootReducer, preloadedState }).
const store = configureStore({ reducer: rootReducer });

export function makeStore(_preloadedState?: Partial<RootState>) {
  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
