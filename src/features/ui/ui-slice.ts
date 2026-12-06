import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface UiState {
  compact: boolean;
  note: string;
}

const initialState: UiState = { compact: false, note: '' };

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    compactToggled(state) {
      state.compact = !state.compact;
    },
    noteChanged(state, action: PayloadAction<string>) {
      state.note = action.payload;
    },
  },
});

export const { compactToggled, noteChanged } = uiSlice.actions;
