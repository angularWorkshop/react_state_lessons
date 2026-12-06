import { isAction, type Middleware } from '@reduxjs/toolkit';

import type { RootState } from './root-reducer';

export interface LogEntry {
  type: string;
  // Did the root state change (a new object after the reducers)?
  changed: boolean;
}

export type LogSink = (entry: LogEntry) => void;

// `Middleware<{}, RootState>`: adds nothing to dispatch, knows the shape of the state.
export function createLoggerMiddleware(log: LogSink): Middleware<{}, RootState> {
  return (api) => (next) => (action) => {
    // In RTK 2 the action is `unknown`: thunks and other values can reach a middleware too.
    if (!isAction(action)) return next(action);

    const before = api.getState();
    const result = next(action);
    log({ type: action.type, changed: api.getState() !== before });
    // Whatever the rest of the chain returned goes back to the caller of dispatch.
    return result;
  };
}
