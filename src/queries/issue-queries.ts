import { keepPreviousData, queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { issuesApi } from '../api/issues';
import type { IssueParams } from '../url/issue-params';

export const issueKeys = {
  all: ['issues'] as const,
  lists: () => [...issueKeys.all, 'list'] as const,
  // The key is built from the parsed params, not from the raw query string:
  // "?page=abc&utm_source=x" and "" are the same screen and share one cache entry.
  list: (params: IssueParams) => [...issueKeys.lists(), params] as const,
};

/** One description of "this list" for the hook and the prefetch: same key, same request, same freshness. */
export function issueListQuery(params: IssueParams) {
  return queryOptions({
    queryKey: issueKeys.list(params),
    queryFn: ({ signal }) => issuesApi.list(params, signal),
    // Back / Forward within 30 seconds is served from the cache without a request.
    staleTime: 30_000,
  });
}

export function useIssueList(params: IssueParams) {
  const queryClient = useQueryClient();
  // While a new page or filter loads, the old rows stay on screen instead of a spinner.
  const query = useQuery({ ...issueListQuery(params), placeholderData: keepPreviousData });
  const { data, isPlaceholderData } = query;

  useEffect(() => {
    // Placeholder data belongs to other params: "next page" computed from it would be wrong.
    if (!data || isPlaceholderData || data.page >= data.totalPages) return;
    void queryClient.prefetchQuery(issueListQuery({ ...params, page: data.page + 1 }));
  }, [data, isPlaceholderData, params, queryClient]);

  return query;
}
