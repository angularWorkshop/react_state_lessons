import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { fetchRepoDetails } from '../search/search-thunks';
import type { RepoDetails } from '../search/types';

export interface DetailsState {
  entities: Record<number, RepoDetails>;
  loadingIds: number[];
  selectedId: number | null;
}

const initialState: DetailsState = { entities: {}, loadingIds: [], selectedId: null };

export const detailsSlice = createSlice({
  name: 'details',
  initialState,
  reducers: {
    repoSelected(state, action: PayloadAction<number>) {
      state.selectedId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRepoDetails.pending, (state, action) => {
        state.loadingIds.push(action.meta.arg);
      })
      .addCase(fetchRepoDetails.fulfilled, (state, action) => {
        state.entities[action.meta.arg] = action.payload;
        state.loadingIds = state.loadingIds.filter((id) => id !== action.meta.arg);
      })
      .addCase(fetchRepoDetails.rejected, (state, action) => {
        state.loadingIds = state.loadingIds.filter((id) => id !== action.meta.arg);
      });
  },
});

export const { repoSelected } = detailsSlice.actions;
