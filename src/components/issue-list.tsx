import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { issueKeys } from '../api/issue-keys';
import { issuesApi, type IssueStatus } from '../api/issues';

interface IssueListProps {
  status: IssueStatus;
  onStatusChange: (status: IssueStatus) => void;
  onSelect: (id: number) => void;
}

const TABS: Array<{ status: IssueStatus; label: string }> = [
  { status: 'open', label: 'Open' },
  { status: 'closed', label: 'Closed' },
];

export function IssueList({ status, onStatusChange, onSelect }: IssueListProps): ReactElement {
  const { data, isPending } = useQuery({
    queryKey: issueKeys.list(status),
    queryFn: () => issuesApi.list(status),
    staleTime: 30_000,
  });

  return (
    <section>
      <div className="row" role="group" aria-label="Status">
        {TABS.map((tab) => (
          <button
            key={tab.status}
            type="button"
            aria-pressed={status === tab.status}
            onClick={() => onStatusChange(tab.status)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {isPending ? <p>Loading issues…</p> : null}
      <ul aria-label="Issues">
        {data?.map((issue) => (
          <li key={issue.id}>
            <button type="button" onClick={() => onSelect(issue.id)}>
              {issue.title}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
