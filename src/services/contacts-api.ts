import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_URL, type Contact, type ContactInput } from '../server/contacts-backend';

// TODO: every save is followed by a refetch of the list and of the open contact,
// although the server already returns the saved contact in the response.
// Drop the tags. In onQueryStarted wait for queryFulfilled and write the returned contact
// into the cached list (updateQueryData) and into the details entry (upsertQueryData).

export const contactsApi = createApi({
  reducerPath: 'contactsApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  tagTypes: ['Contact'],
  endpoints: (build) => ({
    getContacts: build.query<Contact[], void>({
      query: () => 'contacts',
      providesTags: ['Contact'],
    }),
    getContact: build.query<Contact, number>({
      query: (id) => `contacts/${id}`,
      providesTags: ['Contact'],
    }),
    updateContact: build.mutation<Contact, ContactInput & { id: number }>({
      query: ({ id, ...input }) => ({ url: `contacts/${id}`, method: 'PUT', body: input }),
      invalidatesTags: ['Contact'],
    }),
    createContact: build.mutation<Contact, ContactInput>({
      query: (input) => ({ url: 'contacts', method: 'POST', body: input }),
      invalidatesTags: ['Contact'],
    }),
  }),
});

export const { useGetContactsQuery, useGetContactQuery, useUpdateContactMutation, useCreateContactMutation } =
  contactsApi;
