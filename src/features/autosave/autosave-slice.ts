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
    saveStarted(state) {
      state.status = 'saving';
      state.error = null;
    },
    saveSucceeded(state, action: PayloadAction<{ revision: number; savedAt: string }>) {
      state.status = 'saved';
      state.savedRevision = action.payload.revision;
      state.lastSavedAt = action.payload.savedAt;
    },
    saveFailed(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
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

// Needs both slices, so it takes the root state.
export const selectIsDirty = (state: RootState): boolean => state.editor.revision !== state.autosave.savedRevision;
