import { useMutation, useQueryClient } from '@tanstack/react-query';

import { issuesApi, type Issue } from '../api/issues';
import { useUiStore } from '../state/ui-store';
import { issueKeys, issueMutationKeys, type UpdateIssueVariables } from './issue-queries';

export function useUpdateIssue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: issueMutationKeys.update,
    mutationFn: ({ id, changes }: UpdateIssueVariables) => issuesApi.update(id, changes),

    onMutate: async ({ id, changes }) => {
      // A list request that is already running would bring back the old title over the optimistic one.
      await queryClient.cancelQueries({ queryKey: issueKeys.list() });
      // Snapshot only this issue: other writes may be in flight for other rows.
      const previous = queryClient.getQueryData<Issue[]>(issueKeys.list())?.find((issue) => issue.id === id);
      queryClient.setQueryData<Issue[]>(issueKeys.list(), (issues) =>
        issues?.map((issue) => (issue.id === id ? { ...issue, ...changes } : issue)),
      );
      return { previous };
    },

    onError: (_error, { id }, context) => {
      const previous = context?.previous;
      if (!previous) return;
      queryClient.setQueryData<Issue[]>(issueKeys.list(), (issues) =>
        issues?.map((issue) => (issue.id === id ? previous : issue)),
      );
      // The draft stays in the store: the user's input is not lost with the rollback.
    },

    onSuccess: (saved) => {
      // The server answered with the stored issue: put it in the cache instead of refetching the list.
      queryClient.setQueryData<Issue[]>(issueKeys.list(), (issues) =>
        issues?.map((issue) => (issue.id === saved.id ? saved : issue)),
      );
      // Hook-level callbacks run even if the editor has unmounted, so read the store directly.
      const ui = useUiStore.getState();
      ui.discardDraft(saved.id);
      // The user may have opened another issue while this one was saving: do not close that one.
      if (ui.editingId === saved.id) ui.stopEditing();
    },
  });
}

export function useDeleteIssues() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: issueMutationKeys.remove,
    mutationFn: (ids: number[]) => issuesApi.remove(ids),

    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: issueKeys.list() });
      const previous = queryClient.getQueryData<Issue[]>(issueKeys.list()) ?? [];
      queryClient.setQueryData<Issue[]>(issueKeys.list(), (issues) => issues?.filter((issue) => !ids.includes(issue.id)));
      // The selection is not touched here: the list hides the rows, and a rollback brings them back selected.
      return { previous };
    },

    onError: (_error, ids, context) => {
      if (!context) return;
      // Put the deleted rows back in their places; keep the current version of every other row.
      queryClient.setQueryData<Issue[]>(issueKeys.list(), (issues) => {
        if (!issues) return issues;
        const current = new Map(issues.map((issue) => [issue.id, issue]));
        return context.previous
          .filter((issue) => current.has(issue.id) || ids.includes(issue.id))
          .map((issue) => current.get(issue.id) ?? issue);
      });
    },

    onSuccess: (_data, ids) => {
      useUiStore.getState().forgetIssues(ids);
    },
  });
}
