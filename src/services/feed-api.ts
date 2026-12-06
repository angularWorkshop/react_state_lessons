import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_URL, type FeedPage, type Post, type Tag } from '../server/feed-backend';

export interface FeedArgs {
  tag: Tag;
  page: number;
}

export const feedApi = createApi({
  reducerPath: 'feedApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  endpoints: (build) => ({
    getFeed: build.query<FeedPage, FeedArgs>({
      query: ({ tag, page }) => ({ url: 'posts', params: { tag, page } }),
      // The page is left out of the cache key: all pages of one tag live in one entry.
      serializeQueryArgs: ({ endpointName, queryArgs }) => `${endpointName}(${queryArgs.tag})`,
      // Page 1 starts over; later pages are appended, skipping posts we already have
      // (a post published in between shifts the next page by one).
      merge: (current, incoming, { arg }) => {
        if (arg.page === 1) return incoming;
        const seen = new Set(current.items.map((item) => item.id));
        current.items.push(...incoming.items.filter((item) => !seen.has(item.id)));
        current.page = incoming.page;
        current.hasMore = incoming.hasMore;
      },
      // Same cache key, different page: without this the hook would serve the cached entry.
      forceRefetch: ({ currentArg, previousArg }) => currentArg?.page !== previousArg?.page,
    }),
    getPost: build.query<Post, number>({
      query: (id) => `posts/${id}`,
    }),
    getUnreadCount: build.query<number, void>({
      query: () => 'notifications/unread',
      transformResponse: (response: { count: number }) => response.count,
    }),
  }),
});

export const { useGetFeedQuery, useGetPostQuery, useGetUnreadCountQuery, usePrefetch } = feedApi;
