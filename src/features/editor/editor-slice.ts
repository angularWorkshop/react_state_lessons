import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface EditorState {
  title: string;
  body: string;
  // Grows by one on every real change of the title or the body.
  revision: number;
  showPreview: boolean;
}

const initialState: EditorState = { title: '', body: '', revision: 0, showPreview: false };

export const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    titleChanged(state, action: PayloadAction<string>) {
      if (state.title === action.payload) return;
      state.title = action.payload;
      state.revision += 1;
    },
    bodyChanged(state, action: PayloadAction<string>) {
      if (state.body === action.payload) return;
      state.body = action.payload;
      state.revision += 1;
    },
    previewToggled(state) {
      state.showPreview = !state.showPreview;
    },
  },
  selectors: {
    selectTitle: (state) => state.title,
    selectBody: (state) => state.body,
    selectRevision: (state) => state.revision,
    selectShowPreview: (state) => state.showPreview,
  },
});

export const { titleChanged, bodyChanged, previewToggled } = editorSlice.actions;
export const { selectTitle, selectBody, selectRevision, selectShowPreview } = editorSlice.selectors;
