import type { TypedStartListening } from '@reduxjs/toolkit';

import type { AppDispatch, RootState } from '../../app/store';
import { PREFERENCES_KEY } from './preferences-slice';

export type AppStartListening = TypedStartListening<RootState, AppDispatch>;

// Writes preferences to localStorage whenever they change.
export function addPreferencesListener(startListening: AppStartListening): () => void {
  return startListening({
    predicate: (_action, currentState, previousState) => currentState.preferences !== previousState.preferences,
    effect: (_action, listenerApi) => {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(listenerApi.getState().preferences));
    },
  });
}
