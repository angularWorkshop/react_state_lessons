import { createAction, type Action, type Reducer } from '@reduxjs/toolkit';

export interface History<T> {
  past: T[];
  present: T;
  future: T[];
}

export interface UndoableOptions {
  // How many steps back are kept. The oldest snapshot is dropped first.
  limit?: number;
  // Action types that change `present` but are not undo steps (selection, hover, scroll...).
  ignore?: readonly string[];
}

export const undo = createAction('history/undo');
export const redo = createAction('history/redo');
export const historyCleared = createAction('history/cleared');

// A higher-order reducer: takes the slice reducer and returns a reducer for { past, present, future }.
export function undoable<S>(reducer: Reducer<S>, { limit = 50, ignore = [] }: UndoableOptions = {}): Reducer<History<S>> {
  const initial: History<S> = { past: [], present: reducer(undefined, { type: '@@history/INIT' }), future: [] };

  return (state = initial, action: Action) => {
    const { past, present, future } = state;

    if (undo.match(action)) {
      if (past.length === 0) return state;
      return { past: past.slice(0, -1), present: past[past.length - 1]!, future: [present, ...future] };
    }

    if (redo.match(action)) {
      if (future.length === 0) return state;
      return { past: [...past, present], present: future[0]!, future: future.slice(1) };
    }

    if (historyCleared.match(action)) {
      if (past.length === 0 && future.length === 0) return state;
      return { past: [], present, future: [] };
    }

    const next = reducer(present, action);
    // Nothing changed (unknown action, no-op reducer): no new step, and the same object for useSelector.
    if (next === present) return state;

    if (ignore.includes(action.type)) {
      return { past, present: next, future };
    }

    return { past: [...past, present].slice(-limit), present: next, future: [] };
  };
}
