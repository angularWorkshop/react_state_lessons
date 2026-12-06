import { useMutationState } from '@tanstack/react-query';
import { memo, useMemo, type ReactElement } from 'react';

import type { Issue } from '../api/issues';
import { useDeleteIssues } from '../queries/issue-mutations';
import { issueMutationKeys, useIssues, type UpdateIssueVariables } from '../queries/issue-queries';
import { useHasDraft, useIsSelected, useSelectedAmong, useUiStore } from '../state/ui-store';

const IssueRow = memo(function IssueRow({ issue, saving }: { issue: Issue; saving: boolean }): ReactElement {
  const selected = useIsSelected(issue.id);
  const hasDraft = useHasDraft(issue.id);
  const toggleSelected = useUiStore((state) => state.toggleSelected);
  const startEditing = useUiStore((state) => state.startEditing);

  return (
    <tr aria-busy={saving}>
      <td>
        <input
          type="checkbox"
          aria-label={`Select ${issue.title}`}
          checked={selected}
          onChange={() => toggleSelected(issue.id)}
        />
      </td>
      <td>{issue.title}</td>
      <td>{issue.priority}</td>
      <td>{issue.assignee ?? '—'}</td>
      <td>
        {hasDraft ? <span className="muted">Draft </span> : null}
        {saving ? <span className="muted">Saving… </span> : null}
        <button type="button" aria-label={`Edit ${issue.title}`} onClick={() => startEditing(issue.id)}>
          Edit
        </button>
      </td>
    </tr>
  );
});

export function IssueList(): ReactElement {
  const { data, isPending, isError } = useIssues();
  const ids = useMemo(() => data?.map((issue) => issue.id) ?? [], [data]);
  // Only rows that exist right now count: the store may still hold ids of rows hidden by an optimistic delete.
  const selected = useSelectedAmong(ids);
  const selectMany = useUiStore((state) => state.selectMany);
  const deselect = useUiStore((state) => state.deselect);
  const deleteIssues = useDeleteIssues();
  const savingIds = useMutationState({
    filters: { mutationKey: issueMutationKeys.update, status: 'pending' },
    select: (mutation) => (mutation.state.variables as UpdateIssueVariables).id,
  });

  if (isPending) return <p>Loading issues…</p>;
  if (isError) return <p className="error">Could not load issues</p>;

  const allSelected = ids.length > 0 && selected.length === ids.length;

  return (
    <section>
      <div className="row">
        <span>Selected: {selected.length}</span>
        <button
          type="button"
          disabled={selected.length === 0 || deleteIssues.isPending}
          onClick={() => deleteIssues.mutate(selected)}
        >
          Delete selected
        </button>
        {deleteIssues.isError ? (
          <span role="alert" className="error">
            Could not delete {deleteIssues.variables.length} issues
          </span>
        ) : null}
      </div>
      {data.length === 0 ? (
        <p>No issues</p>
      ) : (
        <table aria-label="Issues">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  aria-label="Select all"
                  checked={allSelected}
                  ref={(element) => {
                    if (element) element.indeterminate = selected.length > 0 && !allSelected;
                  }}
                  onChange={() => (allSelected ? deselect(ids) : selectMany(ids))}
                />
              </th>
              <th>Title</th>
              <th>Priority</th>
              <th>Assignee</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.map((issue) => (
              <IssueRow key={issue.id} issue={issue} saving={savingIds.includes(issue.id)} />
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
