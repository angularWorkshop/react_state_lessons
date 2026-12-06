import { useMutation, useQueryClient } from '@tanstack/react-query';

import { issueKeys } from '../api/issue-keys';
import { issuesApi, type IssuePatch } from '../api/issues';

export function useCreateIssue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (title: string) => issuesApi.create(title),
    // A new issue can appear in any list. Returning the promise keeps the mutation
    // pending until the lists are refetched, so the button does not unlock too early.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: issueKeys.lists() }),
  });
}

export function useUpdateIssue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: IssuePatch }) => issuesApi.update(id, patch),
    onSuccess: (issue) => {
      // The server answered with the full updated issue: put it into the card's cache entry
      // instead of asking for it again.
      queryClient.setQueryData(issueKeys.detail(issue.id), issue);
      // Titles and statuses are shown in the lists too, and a status change moves the issue
      // between lists. Lists are cheap to refetch, so invalidate all of them.
      return queryClient.invalidateQueries({ queryKey: issueKeys.lists() });
    },
  });
}
