import type { TypedStartListening } from '@reduxjs/toolkit';

import type { AppDispatch, ListenerExtra, RootState } from '../../app/store';

export type AppStartListening = TypedStartListening<RootState, AppDispatch, ListenerExtra>;

export const SEARCH_DEBOUNCE_MS = 300;
export const UNDO_WINDOW_MS = 5000;

// TODO: register two listeners and return a function that removes both.
//
// 1. Debounced search on queryChanged and searchCancelled (one listener for both, e.g. `matcher: isAnyOf(...)`):
//    - every run first cancels the previous one;
//    - searchCancelled and an empty (trimmed) query start nothing;
//    - otherwise wait SEARCH_DEBOUNCE_MS with listenerApi.delay, dispatch searchStarted(),
//      call extra.api.searchNotes(query, listenerApi.signal) through listenerApi.pause,
//      dispatch searchSucceeded(results) or searchFailed(message); a cancelled run dispatches nothing.
//
// 2. Delete with undo on noteDeleted:
//    - a repeated delete of a note that is already pending does nothing (look at getOriginalState());
//    - wait for deleteUndone of this very note with listenerApi.take(..., UNDO_WINDOW_MS);
//    - offline: wait for `online` with listenerApi.condition(...); the note may be undone meanwhile;
//    - call extra.api.deleteNote(id), then deleteCommitted(id) or deleteFailed({ id, message }).
//    Several notes can be pending at once, so do not cancel other runs here.
export function addNotesListeners(startListening: AppStartListening): () => void {
  void startListening;
  return () => {};
}
