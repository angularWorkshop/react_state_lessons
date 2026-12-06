import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_URL, type Book, type Genre } from '../server/books-backend';

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  endpoints: (build) => ({
    // One cache entry per genre: the argument is part of the cache key.
    getBooks: build.query<Book[], Genre>({
      query: (genre) => ({ url: 'books', params: genre === 'all' ? undefined : { genre } }),
    }),
    getBook: build.query<Book, number>({
      query: (id) => `books/${id}`,
    }),
  }),
});

export const { useGetBooksQuery, useGetBookQuery } = booksApi;
