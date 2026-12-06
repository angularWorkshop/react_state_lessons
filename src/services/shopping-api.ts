import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_URL, type Item } from '../server/shopping-backend';

export interface ToggleArgs {
  listId: string;
  id: number;
  checked: boolean;
}

export interface DeleteArgs {
  listId: string;
  id: number;
}

// TODO: right now a click waits for the PATCH and then for a full refetch of the list.
// Make both mutations optimistic: patch the cached list in onQueryStarted with
// shoppingApi.util.updateQueryData and undo the patch if the request fails.
// After that the tags are not needed any more.

export const shoppingApi = createApi({
  reducerPath: 'shoppingApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  tagTypes: ['Items'],
  endpoints: (build) => ({
    getItems: build.query<Item[], string>({
      query: (listId) => `lists/${listId}/items`,
      providesTags: ['Items'],
    }),
    toggleItem: build.mutation<Item, ToggleArgs>({
      query: ({ listId, id, checked }) => ({ url: `lists/${listId}/items/${id}`, method: 'PATCH', body: { checked } }),
      invalidatesTags: ['Items'],
    }),
    deleteItem: build.mutation<void, DeleteArgs>({
      query: ({ listId, id }) => ({ url: `lists/${listId}/items/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Items'],
    }),
  }),
});

export const { useGetItemsQuery, useToggleItemMutation, useDeleteItemMutation } = shoppingApi;
