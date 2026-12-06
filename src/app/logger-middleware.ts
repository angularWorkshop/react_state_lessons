import type { Middleware } from '@reduxjs/toolkit';

import type { RootState } from './root-reducer';

export interface LogEntry {
  type: string;
  // Did the root state change (a new object after the reducers)?
  changed: boolean;
}

export type LogSink = (entry: LogEntry) => void;

// TODO: a typed middleware `Middleware<{}, RootState>` that logs every plain action.
//  - values that are not actions (check with isAction from @reduxjs/toolkit) go to next() without logging;
//  - call next(action) first, then log { type, changed }, where `changed` compares the root state before and after;
//  - return whatever next(action) returned.
export function createLoggerMiddleware(log: LogSink): Middleware<{}, RootState> {
  void log;
  return () => (next) => (action) => next(action);
}
