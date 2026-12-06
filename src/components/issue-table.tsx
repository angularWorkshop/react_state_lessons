import { useState, type FormEvent, type ReactElement } from 'react';

import type { IssuePriority, IssueSort, IssueStatus } from '../api/issues';
import { useIssueList } from '../queries/issue-queries';
import { DEFAULT_PARAMS, PRIORITY_FILTERS, SORT_ORDERS, STATUS_FILTERS } from '../url/issue-params';
import { useIssueParams } from '../url/use-issue-params';

const SORT_LABELS: Record<IssueSort, string> = { updated: 'Recently updated', priority: 'Priority', title: 'Title' };

function SearchForm({ initial, onSearch }: { initial: string; onSearch: (q: string) => void }): ReactElement {
  // Local while typing; the URL changes on submit only, so typing does not flood the history.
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
  const { data, isPending, isError, isPlaceholderData, refetch } = useIssueList(params);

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
        {/* key: Back / Forward changes q in the URL, and the field must show it, not the old text. */}
        <SearchForm key={params.q} initial={params.q} onSearch={(q) => update({ q })} />
      </div>

      {isPending ? <p>Loading issues…</p> : null}
      {isError ? (
        <div className="row">
          <p role="alert" className="error">
            Could not load issues
          </p>
          <button type="button" onClick={() => void refetch()}>
            Retry
          </button>
        </div>
      ) : null}

      {data ? (
        <>
          <p className="muted">
            Found: {data.total}
            {isPlaceholderData ? ` · Loading page ${params.page}…` : null}
          </p>
          {data.items.length === 0 ? (
            <p>
              No issues match the filters{' '}
              <button type="button" onClick={() => update(DEFAULT_PARAMS)}>
                Reset filters
              </button>
            </p>
          ) : (
            <table aria-label="Issues" aria-busy={isPlaceholderData}>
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
          )}
          <div className="row">
            <button
              type="button"
              disabled={isPlaceholderData || data.page <= 1}
              onClick={() => update({ page: data.page - 1 })}
            >
              Previous
            </button>
            <span>
              Page {data.page} of {data.totalPages}
            </span>
            <button
              type="button"
              disabled={isPlaceholderData || data.page >= data.totalPages}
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
