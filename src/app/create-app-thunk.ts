import { createAsyncThunk } from '@reduxjs/toolkit';

import type { SearchError } from '../features/search/types';
import type { AppDispatch, RootState } from './store';

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: SearchError;
}>();
