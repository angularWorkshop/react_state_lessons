import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent, type ReactElement } from 'react';

import { issueKeys } from '../api/issue-keys';
import { issuesApi } from '../api/issues';
import { useUpdateIssue } from '../hooks/use-issue-mutations';

interface IssueDetailsProps {
  issueId: number;
}

export function IssueDetails({ issueId }: IssueDetailsProps): ReactElement {
  const { data: issue, isPending, isError } = useQuery({
    queryKey: issueKeys.detail(issueId),
    queryFn: () => issuesApi.detail(issueId),
    staleTime: 30_000,
  });
  const updateIssue = useUpdateIssue();
  const [draft, setDraft] = useState<string | null>(null);

  if (isPending) return <p>Loading issue…</p>;
  if (isError) return <p className="error">Issue not found</p>;

  const value = draft ?? issue.title;

  function handleRename(event: FormEvent) {
    event.preventDefault();
    if (!value.trim()) return;
    updateIssue.mutate({ id: issueId, patch: { title: value.trim() } }, { onSuccess: () => setDraft(null) });
  }

  return (
    <article aria-label="Issue details">
      <h2>{issue.title}</h2>
      <p>Status: {issue.status}</p>
      <form className="row" onSubmit={handleRename}>
        <label>
          Title <input value={value} onChange={(event) => setDraft(event.target.value)} />
        </label>
        <button type="submit" disabled={updateIssue.isPending}>
          Save
        </button>
        <button
          type="button"
          disabled={issue.status === 'closed' || updateIssue.isPending}
          onClick={() => updateIssue.mutate({ id: issueId, patch: { status: 'closed' } })}
        >
          Close issue
        </button>
      </form>
      {updateIssue.isError ? (
        <p role="alert" className="error">
          Could not save
        </p>
      ) : null}
    </article>
  );
}
