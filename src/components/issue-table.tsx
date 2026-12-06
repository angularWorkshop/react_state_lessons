// TODO: finish the table states.
// - While new params load, the old rows stay: the table gets aria-busy, the counter line says
//   "Loading page N…", and both pager buttons are disabled. "Loading issues…" is only for the very first load.
// - A failed request shows "Could not load issues" with a Retry button.
// - An empty result shows "No issues match the filters" with a "Reset filters" button.
// - The search field must show the URL value again after Back / Forward.
import { useState, type FormEvent, type ReactElement } from 'react';

import type { IssuePriority, IssueSort, IssueStatus } from '../api/issues';
import { useIssueList } from '../queries/issue-queries';
import { PRIORITY_FILTERS, SORT_ORDERS, STATUS_FILTERS } from '../url/issue-params';
import { useIssueParams } from '../url/use-issue-params';

const SORT_LABELS: Record<IssueSort, string> = { updated: 'Recently updated', priority: 'Priority', title: 'Title' };

function SearchForm({ initial, onSearch }: { initial: string; onSearch: (q: string) => void }): ReactElement {
  const [text, setText] = useState(initial);
  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSearch(text.trim());
  }
  return (
    <form role="search" onSubmit={submit}>
      <input aria-label="Search" value={text} onChange={(event) => setText(event.target.value)} />
      <button type="submit">Search</button>
    </form>
  );
}

export function IssueTable(): ReactElement {
  const [params, update] = useIssueParams();
  const { data, isFetching } = useIssueList(params);

  return (
    <section>
      <div className="filters">
        <select
          aria-label="Status"
          value={params.status}
          onChange={(event) => update({ status: event.target.value as 'all' | IssueStatus })}
        >
          {STATUS_FILTERS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          aria-label="Priority"
          value={params.priority}
          onChange={(event) => update({ priority: event.target.value as 'all' | IssuePriority })}
        >
          {PRIORITY_FILTERS.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort"
          value={params.sort}
          onChange={(event) => update({ sort: event.target.value as IssueSort })}
        >
          {SORT_ORDERS.map((sort) => (
            <option key={sort} value={sort}>
              {SORT_LABELS[sort]}
            </option>
          ))}
        </select>
        <SearchForm initial={params.q} onSearch={(q) => update({ q })} />
      </div>

      {isFetching ? <p>Loading issues…</p> : null}

      {data ? (
        <>
          <p className="muted">Found: {data.total}</p>
          <table aria-label="Issues">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((issue) => (
                <tr key={issue.id}>
                  <td>{issue.title}</td>
                  <td>{issue.status}</td>
                  <td>{issue.priority}</td>
                  <td>{issue.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="row">
            <button type="button" disabled={data.page <= 1} onClick={() => update({ page: data.page - 1 })}>
              Previous
            </button>
            <span>
              Page {data.page} of {data.totalPages}
            </span>
            <button
              type="button"
              disabled={data.page >= data.totalPages}
              onClick={() => update({ page: data.page + 1 })}
            >
              Next
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}
