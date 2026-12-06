import { createSlice } from '@reduxjs/toolkit';

import { searchRepos } from './search-thunks';
import type { Repo, SearchFailure } from './types';

export interface SearchState {
  query: string;
  results: Repo[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: SearchFailure | null;
  requestId: string | null;
}

const initialState: SearchState = { query: '', results: [], status: 'idle', error: null, requestId: null };

export const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    searchCleared: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchRepos.pending, (state, action) => {
        state.status = 'loading';
        state.query = action.meta.arg.trim();
        state.error = null;
        // only the latest request may finish the search
        state.requestId = action.meta.requestId;
      })
      .addCase(searchRepos.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.status = 'succeeded';
        state.results = action.payload;
        state.requestId = null;
      })
      .addCase(searchRepos.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.requestId = null;
        // a cancelled request is not an error: go back to idle, keep the old results
        if (action.meta.aborted) {
          state.status = 'idle';
          return;
        }
        state.status = 'failed';
        state.error = action.payload ?? { kind: 'network', message: action.error.message ?? 'Network error' };
      });
  },
});

export const { searchCleared } = searchSlice.actions;
