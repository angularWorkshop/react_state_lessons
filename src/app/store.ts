import { configureStore } from '@reduxjs/toolkit';

import { createLoggerMiddleware, type LogSink } from './logger-middleware';
import { rootReducer, type RootState } from './root-reducer';

export type { RootState } from './root-reducer';

export interface StoreOptions {
  preloadedState?: Partial<RootState>;
  log?: LogSink;
}

const consoleLog: LogSink = ({ type, changed }) => console.debug(`[action] ${type}${changed ? '' : ' (no change)'}`);

export function makeStore({ preloadedState, log = consoleLog }: StoreOptions = {}) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    // concat: the logger goes after thunk, so it only sees plain actions that reach the reducers.
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(createLoggerMiddleware(log)),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
