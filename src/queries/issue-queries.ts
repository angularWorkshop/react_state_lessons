import { useQuery } from '@tanstack/react-query';

import { issuesApi, type IssueChanges } from '../api/issues';

export const issueKeys = {
  all: ['issues'] as const,
  list: () => [...issueKeys.all, 'list'] as const,
};

// Mutation keys let any component see which writes are running (useMutationState).
export const issueMutationKeys = {
  update: ['issues', 'update'] as const,
  remove: ['issues', 'remove'] as const,
};

export interface UpdateIssueVariables {
  id: number;
  changes: IssueChanges;
}

export function useIssues() {
  return useQuery({ queryKey: issueKeys.list(), queryFn: () => issuesApi.list() });
}
