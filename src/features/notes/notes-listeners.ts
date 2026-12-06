import { isAnyOf, TaskAbortError, type TypedStartListening } from '@reduxjs/toolkit';

import type { AppDispatch, ListenerExtra, RootState } from '../../app/store';
import {
  deleteCommitted,
  deleteFailed,
  deleteUndone,
  noteDeleted,
  queryChanged,
  searchCancelled,
  searchFailed,
  searchStarted,
  searchSucceeded,
} from './notes-slice';

export type AppStartListening = TypedStartListening<RootState, AppDispatch, ListenerExtra>;

export const SEARCH_DEBOUNCE_MS = 300;
export const UNDO_WINDOW_MS = 5000;

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

export function addNotesListeners(startListening: AppStartListening): () => void {
  // Debounced search. Both actions go to the same listener, so cancelActiveListeners() covers both:
  // a new query cancels the old wait/request, "Cancel search" cancels them without starting a new one.
  const stopSearch = startListening({
    matcher: isAnyOf(queryChanged, searchCancelled),
    effect: async (action, listenerApi) => {
      listenerApi.cancelActiveListeners();
      if (!queryChanged.match(action)) return; // searchCancelled: stopping the previous run is all it takes

      const query = action.payload.trim();
      if (!query) return; // the reducer has already cleared the results

      // If another queryChanged arrives during these 300 ms, this run is cancelled right here.
      await listenerApi.delay(SEARCH_DEBOUNCE_MS);

      listenerApi.dispatch(searchStarted());
      try {
        const results = await listenerApi.pause(listenerApi.extra.api.searchNotes(query, listenerApi.signal));
        listenerApi.dispatch(searchSucceeded(results));
      } catch (error) {
        if (error instanceof TaskAbortError) return;
        listenerApi.dispatch(searchFailed(messageOf(error)));
      }
    },
  });

  // Delete with an undo window. No cancelActiveListeners here: every deleted note has its own timer.
  const stopDelete = startListening({
    actionCreator: noteDeleted,
    effect: async (action, listenerApi) => {
      const id = action.payload;
      // The reducer ignores a second delete of the same note; so must the effect.
      if (listenerApi.getOriginalState().notes.pendingDeleteIds.includes(id)) return;

      // take() resolves with [action, state, previousState] or with null after the timeout.
      const undo = await listenerApi.take((next) => deleteUndone.match(next) && next.payload === id, UNDO_WINDOW_MS);
      if (undo) return;

      // Offline: do not fail, wait until the connection is back.
      if (!listenerApi.getState().notes.online) {
        await listenerApi.condition((_next, state) => state.notes.online);
      }
      // "Undo" is still allowed while we were waiting for the network.
      if (!listenerApi.getState().notes.pendingDeleteIds.includes(id)) return;

      try {
        await listenerApi.extra.api.deleteNote(id);
        listenerApi.dispatch(deleteCommitted(id));
      } catch (error) {
        listenerApi.dispatch(deleteFailed({ id, message: messageOf(error) }));
      }
    },
  });

  return () => {
    stopSearch();
    stopDelete();
  };
}
