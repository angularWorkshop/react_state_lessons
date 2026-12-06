import { configureStore } from '@reduxjs/toolkit';

import type { LogSink } from './logger-middleware';
import { rootReducer, type RootState } from './root-reducer';

export type { RootState } from './root-reducer';

export interface StoreOptions {
  preloadedState?: Partial<RootState>;
  log?: LogSink;
}

// TODO: add the logger after the default middleware (thunk included):
//  getDefaultMiddleware().concat(createLoggerMiddleware(log)).
//  By default `log` writes to console.debug.
export function makeStore({ preloadedState }: StoreOptions = {}) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
