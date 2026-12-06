import { useInfiniteQuery } from '@tanstack/react-query';

import { commentKeys, commentsApi } from '../api/comments';

export const MAX_PAGES = 3;

// TODO: a cursor-paginated feed.
//   - the first page starts at cursor 0;
//   - every page knows where the next one starts (nextCursor) and where the previous one
//     starts (prevCursor); null means there is no such page;
//   - keep at most MAX_PAGES pages; dropped pages must be loadable again.
export function useComments() {
  return useInfiniteQuery({
    queryKey: commentKeys.feed(),
    queryFn: ({ pageParam }) => commentsApi.fetchPage(pageParam),
    initialPageParam: 0,
    getNextPageParam: () => undefined,
  });
}
