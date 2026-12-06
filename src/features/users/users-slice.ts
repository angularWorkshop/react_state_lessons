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
    builder.addCase(fetchUsers.fulfilled, (state, action) => {
      state.items = action.payload;
    });
    // TODO: fetchUsers.pending   → status 'loading', error null
    // TODO: fetchUsers.fulfilled → also status 'succeeded'
    // TODO: fetchUsers.rejected  → status 'failed', error from action.payload?.message or action.error.message;
    //                              the users that were already loaded stay
    // TODO: addUser.fulfilled    → append the created user
    // TODO: deleteUser.pending / fulfilled / rejected → deletingIds and deleteErrors (the id is action.meta.arg)
  },
});
