import { combineReducers } from '@reduxjs/toolkit';

import { undoable } from '../features/history/undoable';
import { shapeSelected, shapesSlice } from '../features/shapes/shapes-slice';

export const HISTORY_LIMIT = 20;

export const rootReducer = combineReducers({
  shapes: undoable(shapesSlice.reducer, { limit: HISTORY_LIMIT, ignore: [shapeSelected.type] }),
});

export type RootState = ReturnType<typeof rootReducer>;
