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

  // TODO:
  //   - "Save" sends { title } (trimmed), "Close issue" sends { status: 'closed' };
  //   - after a successful save the input shows the title from the server again;
  //   - "Close issue" is disabled for a closed issue; both buttons are disabled while saving;
  //   - on error show role="alert" "Could not save".
  function handleRename(event: FormEvent) {
    event.preventDefault();
    updateIssue.mutate({ id: issueId, patch: { title: value } });
  }

  return (
    <article aria-label="Issue details">
      <h2>{issue.title}</h2>
      <p>Status: {issue.status}</p>
      <form className="row" onSubmit={handleRename}>
        <label>
          Title <input value={value} onChange={(event) => setDraft(event.target.value)} />
        </label>
        <button type="submit">Save</button>
        <button type="button">Close issue</button>
      </form>
    </article>
  );
}
