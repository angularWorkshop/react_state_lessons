// TODO: describe the list query once and use it everywhere.
// - issueListQuery(params): key from issueKeys.list(params), the request through issuesApi.list, staleTime 30 s.
// - useIssueList(params): keep the previous rows while new params load, and prefetch the next page
//   (only from real data, never past the last page).
import { queryOptions, useQuery } from '@tanstack/react-query';

import { issuesApi } from '../api/issues';
import type { IssueParams } from '../url/issue-params';

export const issueKeys = {
  all: ['issues'] as const,
  lists: () => [...issueKeys.all, 'list'] as const,
  list: (params: IssueParams) => [...issueKeys.lists(), params] as const,
};

export function issueListQuery(params: IssueParams) {
  return queryOptions({
    queryKey: ['issues', window.location.search] as const,
    queryFn: () => issuesApi.list(params),
    staleTime: 0,
  });
}

export function useIssueList(params: IssueParams) {
  return useQuery(issueListQuery(params));
}
