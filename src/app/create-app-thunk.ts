import { createAsyncThunk } from '@reduxjs/toolkit';

import type { ApiError } from '../api/api-error';
import type { AppDispatch, RootState } from './store';

// Like useAppSelector: the types are declared once, every thunk of the app gets them.
export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: ApiError;
}>();
