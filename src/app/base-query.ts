import {
  fetchBaseQuery,
  type BaseQueryApi,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import { API_URL, type TokenPair } from '../server/account-backend';
import { authSlice, loggedOut, tokenRefreshed, type AuthState } from '../features/auth/auth-slice';

type State = { [authSlice.reducerPath]: AuthState };
const accessToken = (api: BaseQueryApi) => (api.getState() as State).auth.accessToken;
const refreshToken = (api: BaseQueryApi) => (api.getState() as State).auth.refreshToken;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as State).auth.accessToken;
    if (token) headers.set('authorization', `Bearer ${token}`);
    return headers;
  },
});

// The one refresh in flight, shared by every request that got a 401 meanwhile.
let refreshing: Promise<boolean> | null = null;

async function refresh(api: BaseQueryApi, extraOptions: object): Promise<boolean> {
  const token = refreshToken(api);
  if (!token) {
    api.dispatch(loggedOut());
    return false;
  }
  const result = await rawBaseQuery({ url: 'auth/refresh', method: 'POST', body: { refreshToken: token } }, api, extraOptions);
  if (result.data) {
    api.dispatch(tokenRefreshed(result.data as TokenPair));
    return true;
  }
  api.dispatch(loggedOut());
  return false;
}

export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  // A refresh is already running: do not send a request with a token that is about to be replaced.
  if (refreshing) await refreshing;

  const sentWith = accessToken(api);
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status !== 401) return result;

  // Someone refreshed while this request was in flight: just retry with the new token.
  const current = accessToken(api);
  if (current && current !== sentWith) return rawBaseQuery(args, api, extraOptions);

  refreshing ??= refresh(api, extraOptions).finally(() => {
    refreshing = null;
  });
  const refreshed = await refreshing;

  // One retry only: if the fresh token is rejected too, report the 401 instead of looping.
  return refreshed ? rawBaseQuery(args, api, extraOptions) : result;
};
