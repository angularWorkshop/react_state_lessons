import { TaskAbortError, type TypedStartListening } from '@reduxjs/toolkit';

import type { AppDispatch, ListenerExtra, RootState } from '../../app/store';
import { saveFailed, saveRetried, saveStarted, saveSucceeded } from './autosave-slice';

export type AppStartListening = TypedStartListening<RootState, AppDispatch, ListenerExtra>;

export function addAutosaveListener(startListening: AppStartListening): () => void {
  return startListening({
    // React to the state, not to a list of action types: any action that changed the title or
    // the body counts. Toggling the preview or the autosave status itself does not.
    predicate: (action, currentState, previousState) =>
      saveRetried.match(action) || currentState.editor.revision !== previousState.editor.revision,

    effect: async (_action, listenerApi) => {
      // Only the newest save matters: abort the previous run (its signal and its pause()).
      listenerApi.cancelActiveListeners();

      const { title, body, revision } = listenerApi.getState().editor;
      listenerApi.dispatch(saveStarted());

      try {
        const { savedAt } = await listenerApi.pause(
          listenerApi.extra.api.saveDocument({ title, body }, listenerApi.signal),
        );
        listenerApi.dispatch(saveSucceeded({ revision, savedAt }));
      } catch (error) {
        // A newer edit cancelled this run. That is not a failure: the newer run owns the status now.
        if (error instanceof TaskAbortError) return;
        listenerApi.dispatch(saveFailed(error instanceof Error ? error.message : String(error)));
      }
    },
  });
}
