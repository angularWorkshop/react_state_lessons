import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_URL, type Contact, type ContactInput } from '../server/contacts-backend';

export const contactsApi = createApi({
  reducerPath: 'contactsApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  endpoints: (build) => ({
    getContacts: build.query<Contact[], void>({
      query: () => 'contacts',
    }),
    getContact: build.query<Contact, number>({
      query: (id) => `contacts/${id}`,
    }),
    updateContact: build.mutation<Contact, ContactInput & { id: number }>({
      query: ({ id, ...input }) => ({ url: `contacts/${id}`, method: 'PUT', body: input }),
      // Pessimistic: touch the cache only with what the server returned.
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        let saved: Contact;
        try {
          ({ data: saved } = await queryFulfilled);
        } catch {
          return; // nothing was changed, nothing to roll back
        }
        // updateQueryData edits the list only if it is cached; it never creates an entry.
        dispatch(
          contactsApi.util.updateQueryData('getContacts', undefined, (draft) => {
            const index = draft.findIndex((contact) => contact.id === saved.id);
            if (index !== -1) draft[index] = saved;
          }),
        );
        // upsertQueryData creates or replaces the details entry: opening it costs no request.
        void dispatch(contactsApi.util.upsertQueryData('getContact', saved.id, saved));
      },
    }),
    createContact: build.mutation<Contact, ContactInput>({
      query: (input) => ({ url: 'contacts', method: 'POST', body: input }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        let created: Contact;
        try {
          ({ data: created } = await queryFulfilled);
        } catch {
          return;
        }
        dispatch(
          contactsApi.util.updateQueryData('getContacts', undefined, (draft) => {
            draft.push(created);
          }),
        );
        void dispatch(contactsApi.util.upsertQueryData('getContact', created.id, created));
      },
    }),
  }),
});

export const { useGetContactsQuery, useGetContactQuery, useUpdateContactMutation, useCreateContactMutation } =
  contactsApi;
