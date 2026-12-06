import type { IssueListRequest, IssuePriority, IssueSort, IssueStatus } from '../api/issues';

/** The screen state that lives in the URL. It is exactly what the list request needs. */
export type IssueParams = IssueListRequest;

export const STATUS_FILTERS: ReadonlyArray<'all' | IssueStatus> = ['all', 'open', 'in_progress', 'done'];
export const PRIORITY_FILTERS: ReadonlyArray<'all' | IssuePriority> = ['all', 'low', 'medium', 'high'];
export const SORT_ORDERS: readonly IssueSort[] = ['updated', 'priority', 'title'];

export const DEFAULT_PARAMS: IssueParams = { status: 'all', priority: 'all', q: '', sort: 'updated', page: 1 };

/** Query keys owned by the issue list, in the order they are written. Everything else belongs to someone else. */
export const ISSUE_PARAM_KEYS = ['status', 'priority', 'q', 'sort', 'page'] as const;

const MAX_QUERY_LENGTH = 100;

function oneOf<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

function parsePage(value: string | null): number {
  if (value === null || !/^\d+$/.test(value)) return DEFAULT_PARAMS.page;
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : DEFAULT_PARAMS.page;
}

/** Never throws: every broken field falls back to its default on its own. */
export function parseIssueParams(search: string): IssueParams {
  const query = new URLSearchParams(search);
  return {
    status: oneOf(query.get('status'), STATUS_FILTERS, DEFAULT_PARAMS.status),
    priority: oneOf(query.get('priority'), PRIORITY_FILTERS, DEFAULT_PARAMS.priority),
    q: (query.get('q') ?? '').trim().slice(0, MAX_QUERY_LENGTH),
    sort: oneOf(query.get('sort'), SORT_ORDERS, DEFAULT_PARAMS.sort),
    page: parsePage(query.get('page')),
  };
}

/**
 * Builds the query string for `params` on top of `base`: foreign keys stay,
 * our keys are written in a fixed order, defaults are left out. Returns '' or '?…'.
 */
export function serializeIssueParams(params: IssueParams, base = ''): string {
  const query = new URLSearchParams(base);
  for (const key of ISSUE_PARAM_KEYS) query.delete(key);

  const q = params.q.trim();
  if (params.status !== DEFAULT_PARAMS.status) query.set('status', params.status);
  if (params.priority !== DEFAULT_PARAMS.priority) query.set('priority', params.priority);
  if (q) query.set('q', q);
  if (params.sort !== DEFAULT_PARAMS.sort) query.set('sort', params.sort);
  if (params.page !== DEFAULT_PARAMS.page) query.set('page', String(params.page));

  const result = query.toString();
  return result ? `?${result}` : '';
}
