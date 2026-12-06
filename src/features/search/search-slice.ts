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
        // TODO: remember action.meta.requestId: only the latest request may finish the search
      })
      .addCase(searchRepos.fulfilled, (state, action) => {
        // TODO: ignore responses of older requests
        state.status = 'succeeded';
        state.results = action.payload;
      })
      .addCase(searchRepos.rejected, (state, action) => {
        // TODO: ignore older requests; a cancelled request (action.meta.aborted) is not an error:
        //       status goes back to 'idle', results stay.
        // TODO: the error is action.payload, or { kind: 'network', message: action.error.message } when there is no payload.
        state.status = 'failed';
        state.error = { kind: 'network', message: action.error.message ?? 'Network error' };
      });
  },
});

export const { searchCleared } = searchSlice.actions;
