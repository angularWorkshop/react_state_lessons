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

export const shoppingApi = createApi({
  reducerPath: 'shoppingApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  endpoints: (build) => ({
    getItems: build.query<Item[], string>({
      query: (listId) => `lists/${listId}/items`,
    }),
    toggleItem: build.mutation<Item, ToggleArgs>({
      query: ({ listId, id, checked }) => ({ url: `lists/${listId}/items/${id}`, method: 'PATCH', body: { checked } }),
      // No tags to invalidate: the cache is already right, a refetch would only cost a request.
      async onQueryStarted({ listId, id, checked }, { dispatch, queryFulfilled }) {
        // The second argument must be the same cache key the list was loaded with.
        const patch = dispatch(
          shoppingApi.util.updateQueryData('getItems', listId, (draft) => {
            const item = draft.find((entry) => entry.id === id);
            if (item) item.checked = checked;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          // undo applies inverse patches: other optimistic changes made meanwhile survive.
          patch.undo();
        }
      },
    }),
    deleteItem: build.mutation<void, DeleteArgs>({
      query: ({ listId, id }) => ({ url: `lists/${listId}/items/${id}`, method: 'DELETE' }),
      async onQueryStarted({ listId, id }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          shoppingApi.util.updateQueryData('getItems', listId, (draft) => {
            const index = draft.findIndex((entry) => entry.id === id);
            if (index !== -1) draft.splice(index, 1);
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),
  }),
});

export const { useGetItemsQuery, useToggleItemMutation, useDeleteItemMutation } = shoppingApi;
