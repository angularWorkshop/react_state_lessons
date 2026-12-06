import { useMutation } from '@tanstack/react-query';

import { issuesApi, type IssuePatch } from '../api/issues';

// TODO: after a successful change the cache must show what the server has now, with as few
// requests as possible. Use the key factory from '../api/issue-keys'.
//   - creating an issue can change any list;
//   - an update returns the full updated issue: there is no need to GET the card again,
//     but its title and status are shown in the lists too;
//   - do not refresh more than needed (not `issueKeys.all`);
//   - the mutation should stay pending until the affected lists are refetched.

export function useCreateIssue() {
  return useMutation({
    mutationFn: (title: string) => issuesApi.create(title),
  });
}

export function useUpdateIssue() {
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: IssuePatch }) => issuesApi.update(id, patch),
  });
}
