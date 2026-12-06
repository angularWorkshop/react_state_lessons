// TODO: make parsing safe and the URL canonical.
// - parseIssueParams must never trust the URL: links are edited by hand and come from old versions of the app.
//   Every field falls back to its default on its own; `q` is trimmed (and at most 100 characters).
// - serializeIssueParams writes only what differs from the defaults, always in the order of ISSUE_PARAM_KEYS,
//   and keeps params that are not ours (utm_source and friends).
import type { IssueListRequest, IssuePriority, IssueSort, IssueStatus } from '../api/issues';

/** The screen state that lives in the URL. It is exactly what the list request needs. */
export type IssueParams = IssueListRequest;

export const STATUS_FILTERS: ReadonlyArray<'all' | IssueStatus> = ['all', 'open', 'in_progress', 'done'];
export const PRIORITY_FILTERS: ReadonlyArray<'all' | IssuePriority> = ['all', 'low', 'medium', 'high'];
export const SORT_ORDERS: readonly IssueSort[] = ['updated', 'priority', 'title'];

export const DEFAULT_PARAMS: IssueParams = { status: 'all', priority: 'all', q: '', sort: 'updated', page: 1 };

/** Query keys owned by the issue list, in the order they are written. Everything else belongs to someone else. */
export const ISSUE_PARAM_KEYS = ['status', 'priority', 'q', 'sort', 'page'] as const;

export function parseIssueParams(search: string): IssueParams {
  const query = new URLSearchParams(search);
  return {
    status: (query.get('status') ?? DEFAULT_PARAMS.status) as IssueParams['status'],
    priority: (query.get('priority') ?? DEFAULT_PARAMS.priority) as IssueParams['priority'],
    q: query.get('q') ?? '',
    sort: (query.get('sort') ?? DEFAULT_PARAMS.sort) as IssueSort,
    page: Number(query.get('page') ?? DEFAULT_PARAMS.page),
  };
}

export function serializeIssueParams(params: IssueParams, base = ''): string {
  void base;
  const query = new URLSearchParams();
  for (const key of ISSUE_PARAM_KEYS) query.set(key, String(params[key]));
  return `?${query.toString()}`;
}
