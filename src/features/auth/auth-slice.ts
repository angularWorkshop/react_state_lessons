import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
}

const initialState: AuthState = { accessToken: null, refreshToken: null };

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn: (_state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) => action.payload,
    // Some servers rotate the refresh token, some do not send it again: keep the old one then.
    tokenRefreshed: (state, action: PayloadAction<{ accessToken: string; refreshToken?: string }>) => {
      state.accessToken = action.payload.accessToken;
      if (action.payload.refreshToken) state.refreshToken = action.payload.refreshToken;
    },
    loggedOut: () => initialState,
  },
  selectors: {
    selectAccessToken: (state) => state.accessToken,
    selectRefreshToken: (state) => state.refreshToken,
    selectIsSignedIn: (state) => state.accessToken !== null,
  },
});

export const { signedIn, tokenRefreshed, loggedOut } = authSlice.actions;
export const { selectAccessToken, selectRefreshToken, selectIsSignedIn } = authSlice.selectors;
