import { useInfiniteQuery } from '@tanstack/react-query';

import { commentKeys, commentsApi } from '../api/comments';

export const MAX_PAGES = 3;

export function useComments() {
  return useInfiniteQuery({
    queryKey: commentKeys.feed(),
    queryFn: ({ pageParam }) => commentsApi.fetchPage(pageParam),
    initialPageParam: 0,
    // null/undefined means "there is no next page": hasNextPage becomes false.
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    // Needed with maxPages: once the first pages are dropped, this is how to get them back.
    getPreviousPageParam: (firstPage) => firstPage.prevCursor,
    // Keep at most 3 pages in memory and on screen; older ones are dropped from the other end.
    maxPages: MAX_PAGES,
  });
}
