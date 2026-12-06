import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { authSlice, type AuthState } from '../features/auth/auth-slice';
import { accountApi } from '../services/account-api';

const rootReducer = combineSlices(authSlice, accountApi);

export function makeStore(auth?: AuthState) {
  return configureStore({
    reducer: rootReducer,
    preloadedState: auth ? { auth } : undefined,
    middleware: (getDefault) => getDefault().concat(accountApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof rootReducer>;
