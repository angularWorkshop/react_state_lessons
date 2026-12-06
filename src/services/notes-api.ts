import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';

import { fakeServer, type Note, type Profile } from '../server/fake-server';

export interface ApiError {
  message: string;
}

// TODO: connect the endpoints with tags.
// - declare the tag types
// - each query says which data it holds, each mutation says which data it made stale
// - a failed add must not refetch anything; deleting does not change the profile counter
// - queryFn must never throw: return { error: { message } } instead

export const notesApi = createApi({
  reducerPath: 'notesApi',
  baseQuery: fakeBaseQuery<ApiError>(),
  endpoints: (build) => ({
    getNotes: build.query<Note[], void>({
      queryFn: async () => ({ data: await fakeServer.list() }),
    }),
    getProfile: build.query<Profile, void>({
      queryFn: async () => ({ data: await fakeServer.profile() }),
    }),
    addNote: build.mutation<Note, string>({
      queryFn: async (text) => ({ data: await fakeServer.add(text) }),
    }),
    deleteNote: build.mutation<null, number>({
      // TODO: call fakeServer.remove(id)
      queryFn: async () => ({ data: null }),
    }),
  }),
});

export const { useGetNotesQuery, useGetProfileQuery, useAddNoteMutation, useDeleteNoteMutation } = notesApi;
