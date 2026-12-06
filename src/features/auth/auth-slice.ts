import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
}

const initialState: AuthState = { accessToken: null, refreshToken: null };

// TODO: check the two reducers below against "Правила поведения" in the theory.

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn: (_state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) => action.payload,
    tokenRefreshed: (state, action: PayloadAction<{ accessToken: string; refreshToken?: string }>) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken ?? null;
    },
    loggedOut: (state) => {
      state.accessToken = null;
    },
  },
  selectors: {
    selectAccessToken: (state) => state.accessToken,
    selectRefreshToken: (state) => state.refreshToken,
    selectIsSignedIn: (state) => state.accessToken !== null,
  },
});

export const { signedIn, tokenRefreshed, loggedOut } = authSlice.actions;
export const { selectAccessToken, selectRefreshToken, selectIsSignedIn } = authSlice.selectors;
