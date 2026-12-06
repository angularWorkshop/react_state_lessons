import { createAction, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface AutosaveState {
  status: SaveStatus;
  // The editor revision that the server has confirmed.
  savedRevision: number;
  lastSavedAt: string | null;
  error: string | null;
}

const initialState: AutosaveState = { status: 'idle', savedRevision: 0, lastSavedAt: null, error: null };

// The "Retry" button. No reducer reacts to it: only the listener does.
export const saveRetried = createAction('autosave/saveRetried');

export const autosaveSlice = createSlice({
  name: 'autosave',
  initialState,
  reducers: {
    // TODO: status "saving", forget the previous error.
    saveStarted(state) {
      void state;
    },
    // TODO: status "saved", remember the confirmed revision and savedAt.
    saveSucceeded(state, action: PayloadAction<{ revision: number; savedAt: string }>) {
      void state;
      void action;
    },
    // TODO: status "error" with the message.
    saveFailed(state, action: PayloadAction<string>) {
      void state;
      void action;
    },
  },
  selectors: {
    selectSaveStatus: (state) => state.status,
    selectSaveError: (state) => state.error,
    selectLastSavedAt: (state) => state.lastSavedAt,
  },
});

export const { saveStarted, saveSucceeded, saveFailed } = autosaveSlice.actions;
export const { selectSaveStatus, selectSaveError, selectLastSavedAt } = autosaveSlice.selectors;

// TODO: the document is dirty while the editor revision differs from the confirmed one.
export const selectIsDirty = (state: RootState): boolean => {
  void state;
  return false;
};
