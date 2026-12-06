import { createSlice } from '@reduxjs/toolkit';

import { addUser, deleteUser, fetchUsers, type User } from './users-thunks';

export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface UsersState {
  items: User[];
  status: LoadStatus;
  error: string | null;
  deletingIds: number[];
  deleteErrors: Record<number, string>;
}

const initialState: UsersState = { items: [], status: 'idle', error: null, deletingIds: [], deleteErrors: {} };

export const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed';
        // payload: our typed ApiError from rejectWithValue; error: anything that was thrown
        state.error = action.payload?.message ?? action.error.message ?? 'Unknown error';
      })
      .addCase(addUser.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(deleteUser.pending, (state, action) => {
        // the thunk argument is available in every lifecycle action as meta.arg
        state.deletingIds.push(action.meta.arg);
        delete state.deleteErrors[action.meta.arg];
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.items = state.items.filter((user) => user.id !== action.payload);
        state.deletingIds = state.deletingIds.filter((id) => id !== action.payload);
      })
      .addCase(deleteUser.rejected, (state, action) => {
        const id = action.meta.arg;
        state.deletingIds = state.deletingIds.filter((item) => item !== id);
        state.deleteErrors[id] = action.payload?.message ?? action.error.message ?? 'Unknown error';
      });
  },
});
