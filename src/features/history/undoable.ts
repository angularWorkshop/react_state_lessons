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

// TODO: a higher-order reducer around `reducer` that keeps { past, present, future }.
//  - initial state: empty past and future, present = reducer(undefined, someInitAction);
//  - undo / redo move one snapshot between past, present and future;
//  - historyCleared empties past and future, present stays;
//  - any other action: run the slice reducer on `present`;
//      nothing changed → return the very same state object;
//      the type is in `ignore` → new present, past and future untouched;
//      otherwise → old present goes to the end of past (at most `limit` entries), future is cleared;
//  - undo / redo / historyCleared with nothing to do return the same state object.
export function undoable<S>(reducer: Reducer<S>, options: UndoableOptions = {}): Reducer<History<S>> {
  void options;
  const initial: History<S> = { past: [], present: reducer(undefined, { type: '@@history/INIT' }), future: [] };

  return (state = initial, action: Action) => ({ past: [], present: reducer(state.present, action), future: [] });
}
