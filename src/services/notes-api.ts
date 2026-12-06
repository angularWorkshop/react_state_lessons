import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';

import { fakeServer, type Note, type Profile } from '../server/fake-server';

export interface ApiError {
  message: string;
}

export const notesApi = createApi({
  reducerPath: 'notesApi',
  // Our "backend" is a JS object, so every endpoint uses queryFn instead of a URL.
  baseQuery: fakeBaseQuery<ApiError>(),
  tagTypes: ['Note', 'Profile'],
  endpoints: (build) => ({
    getNotes: build.query<Note[], void>({
      queryFn: async () => ({ data: await fakeServer.list() }),
      providesTags: ['Note'],
    }),
    getProfile: build.query<Profile, void>({
      queryFn: async () => ({ data: await fakeServer.profile() }),
      providesTags: ['Profile'],
    }),
    addNote: build.mutation<Note, string>({
      // queryFn must not throw: a failure is returned as { error }.
      queryFn: async (text) => {
        try {
          return { data: await fakeServer.add(text) };
        } catch (error) {
          return { error: { message: error instanceof Error ? error.message : 'Unknown error' } };
        }
      },
      // A rejected mutation invalidates its tags too, unless the callback says otherwise.
      invalidatesTags: (_result, error) => (error ? [] : ['Note', 'Profile']),
    }),
    deleteNote: build.mutation<null, number>({
      queryFn: async (id) => {
        await fakeServer.remove(id);
        return { data: null };
      },
      // The all-time counter in the profile does not change on delete.
      invalidatesTags: ['Note'],
    }),
  }),
});

export const { useGetNotesQuery, useGetProfileQuery, useAddNoteMutation, useDeleteNoteMutation } = notesApi;
