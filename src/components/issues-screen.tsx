import type { ReactElement } from 'react';

import { useIssues } from '../queries/issue-queries';
import { useUiStore } from '../state/ui-store';
import { IssueEditor } from './issue-editor';
import { IssueList } from './issue-list';

function EditorPanel(): ReactElement | null {
  const editingId = useUiStore((state) => state.editingId);
  const { data } = useIssues();
  // Derived, not synced: if the issue is gone (deleted, or hidden by an optimistic delete), there is no editor.
  const issue = data?.find((item) => item.id === editingId);
  if (!issue) return null;
  // key: another issue means another form with its own default values.
  return <IssueEditor key={issue.id} issue={issue} />;
}

export function IssuesScreen(): ReactElement {
  return (
    <div>
      <IssueList />
      <EditorPanel />
    </div>
  );
}
