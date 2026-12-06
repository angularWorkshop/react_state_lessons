import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth } from '../app/base-query';

export const accountApi = createApi({
  reducerPath: 'accountApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (build) => ({
    getMe: build.query<{ name: string }, void>({ query: () => 'me' }),
    getInvoices: build.query<Array<{ id: number }>, void>({ query: () => 'invoices' }),
    getNotifications: build.query<{ unread: number }, void>({ query: () => 'notifications' }),
  }),
});

export const { useGetMeQuery, useGetInvoicesQuery, useGetNotificationsQuery } = accountApi;
