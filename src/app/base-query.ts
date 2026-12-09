import { fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

import { API_URL } from '../server/account-backend';

// TODO: build the base query of the account API on top of fetchBaseQuery.
// 1. Every request carries "Authorization: Bearer <accessToken>" taken from state.auth (prepareHeaders).
// 2. On 401: call POST auth/refresh with { refreshToken }, store the new tokens (tokenRefreshed)
//    and retry the original request once. If the refresh fails, dispatch loggedOut.
// 3. Several requests that get a 401 together must cause exactly one refresh. Requests that start
//    while a refresh is running must wait for it. The theory lists the remaining races.

const rawBaseQuery = fetchBaseQuery({ baseUrl: API_URL });

export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => rawBaseQuery(args, api, extraOptions);
