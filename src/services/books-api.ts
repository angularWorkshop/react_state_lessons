import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_URL, type Book, type Genre } from '../server/books-backend';

// TODO: describe the books API.
// - fetchBaseQuery needs the absolute API_URL: a relative path cannot be resolved in tests
// - getBooks(genre): GET books, add ?genre=<genre> only when the genre is not 'all'
// - getBook(id): GET books/<id>
void API_URL;

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/v1/' }),
  endpoints: (build) => ({
    getBooks: build.query<Book[], Genre>({
      query: (genre) => `books?genre=${genre}`,
    }),
    getBook: build.query<Book, number>({
      query: () => 'books',
    }),
  }),
});

export const { useGetBooksQuery, useGetBookQuery } = booksApi;
