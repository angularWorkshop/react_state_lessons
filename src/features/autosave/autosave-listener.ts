import type { TypedStartListening } from '@reduxjs/toolkit';

import type { AppDispatch, ListenerExtra, RootState } from '../../app/store';

export type AppStartListening = TypedStartListening<RootState, AppDispatch, ListenerExtra>;

// TODO: register the autosave listener and return the unsubscribe function from startListening.
//  - predicate: run on `saveRetried`, or when `editor.revision` differs between currentState and previousState;
//  - effect: cancel the previous run, read { title, body, revision } from the state, dispatch saveStarted(),
//    save through listenerApi.pause(listenerApi.extra.api.saveDocument(draft, listenerApi.signal)),
//    then dispatch saveSucceeded({ revision, savedAt }) or saveFailed(message);
//  - a run cancelled by a newer edit must not dispatch anything.
export function addAutosaveListener(startListening: AppStartListening): () => void {
  void startListening;
  return () => {};
}
