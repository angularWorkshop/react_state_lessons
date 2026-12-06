// TODO: make both writes optimistic.
// - The table must show the change before the server answers, and a list request that is already running
//   must not bring the old data back.
// - On error, undo only what this mutation did. The user's input must survive a failed save.
// - The list shows "Saving…" through useMutationState: it needs to recognize these mutations.
// - After a successful delete nothing in client state may point at the deleted issues.
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { issuesApi } from '../api/issues';
import { useUiStore } from '../state/ui-store';
import { issueKeys, type UpdateIssueVariables } from './issue-queries';

export function useUpdateIssue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, changes }: UpdateIssueVariables) => issuesApi.update(id, changes),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: issueKeys.list() });
      useUiStore.getState().stopEditing();
    },
  });
}

export function useDeleteIssues() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids: number[]) => issuesApi.remove(ids),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: issueKeys.list() });
    },
  });
}
