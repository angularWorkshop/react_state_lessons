import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { SEED_NOTES, type Note } from '../../api/notes-api';

export type SearchStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface NotesState {
  items: Note[];
  // Deleted in the UI, but still waiting for the undo window (or for the network) before the API call.
  pendingDeleteIds: string[];
  deleteError: string | null;
  online: boolean;
  query: string;
  search: { status: SearchStatus; results: Note[]; error: string | null };
}

const initialState: NotesState = {
  items: SEED_NOTES,
  pendingDeleteIds: [],
  deleteError: null,
  online: true,
  query: '',
  search: { status: 'idle', results: [], error: null },
};

export const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    queryChanged(state, action: PayloadAction<string>) {
      state.query = action.payload;
      // An empty query needs no request: clear right away.
      if (!action.payload.trim()) {
        state.search = { status: 'idle', results: [], error: null };
      }
    },
    searchStarted(state) {
      state.search.status = 'loading';
      state.search.error = null;
    },
    searchSucceeded(state, action: PayloadAction<Note[]>) {
      state.search.status = 'succeeded';
      state.search.results = action.payload;
    },
    searchFailed(state, action: PayloadAction<string>) {
      state.search.status = 'failed';
      state.search.error = action.payload;
    },
    searchCancelled(state) {
      state.search.status = 'idle';
    },

    noteDeleted(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (!state.items.some((note) => note.id === id) || state.pendingDeleteIds.includes(id)) return;
      state.pendingDeleteIds.push(id);
      state.deleteError = null;
    },
    deleteUndone(state, action: PayloadAction<string>) {
      state.pendingDeleteIds = state.pendingDeleteIds.filter((id) => id !== action.payload);
    },
    deleteCommitted(state, action: PayloadAction<string>) {
      state.items = state.items.filter((note) => note.id !== action.payload);
      state.pendingDeleteIds = state.pendingDeleteIds.filter((id) => id !== action.payload);
    },
    deleteFailed(state, action: PayloadAction<{ id: string; message: string }>) {
      state.pendingDeleteIds = state.pendingDeleteIds.filter((id) => id !== action.payload.id);
      state.deleteError = action.payload.message;
    },
    connectionChanged(state, action: PayloadAction<boolean>) {
      state.online = action.payload;
    },
  },
  selectors: {
    selectQuery: (state) => state.query,
    selectSearch: (state) => state.search,
    selectOnline: (state) => state.online,
    selectDeleteError: (state) => state.deleteError,
    selectIsPendingDelete: (state, id: string) => state.pendingDeleteIds.includes(id),
  },
});

export const {
  queryChanged,
  searchStarted,
  searchSucceeded,
  searchFailed,
  searchCancelled,
  noteDeleted,
  deleteUndone,
  deleteCommitted,
  deleteFailed,
  connectionChanged,
} = notesSlice.actions;

export const { selectQuery, selectSearch, selectOnline, selectDeleteError, selectIsPendingDelete } =
  notesSlice.selectors;

const selectItems = (state: { notes: NotesState }) => state.notes.items;
const selectPendingIds = (state: { notes: NotesState }) => state.notes.pendingDeleteIds;

export const selectVisibleNotes = createSelector([selectItems, selectPendingIds], (items, pending) =>
  pending.length ? items.filter((note) => !pending.includes(note.id)) : items,
);

export const selectPendingNotes = createSelector([selectItems, selectPendingIds], (items, pending) =>
  items.filter((note) => pending.includes(note.id)),
);
