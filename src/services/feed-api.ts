import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_URL, type FeedPage, type Post, type Tag } from '../server/feed-backend';

export interface FeedArgs {
  tag: Tag;
  page: number;
}

// TODO: every page is a separate cache entry now, so "Load more" replaces the list
// instead of growing it. Keep one entry per tag (serializeQueryArgs), glue the pages
// together in merge (page 1 starts over, no duplicate posts) and tell RTK Query when a
// new page has to be fetched although the cache key did not change (forceRefetch).

export const feedApi = createApi({
  reducerPath: 'feedApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  endpoints: (build) => ({
    getFeed: build.query<FeedPage, FeedArgs>({
      query: ({ tag, page }) => ({ url: 'posts', params: { tag, page } }),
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
