import { useState, type ReactElement } from 'react';

import type { IssueStatus } from '../api/issues';
import { IssueDetails } from './issue-details';
import { IssueList } from './issue-list';
import { NewIssueForm } from './new-issue-form';

export function IssuesPage(): ReactElement {
  const [status, setStatus] = useState<IssueStatus>('open');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  return (
    <>
      <NewIssueForm />
      <IssueList status={status} onStatusChange={setStatus} onSelect={setSelectedId} />
      {selectedId === null ? (
        <p className="muted">Pick an issue</p>
      ) : (
        <IssueDetails key={selectedId} issueId={selectedId} />
      )}
    </>
  );
}
