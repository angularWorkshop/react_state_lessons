// The app talks to the backend only through `issuesApi`. The preview uses the in-memory server below;
// tests replace `issuesApi.list` with a backend that answers only when the test says so.

export type IssueStatus = 'open' | 'in_progress' | 'done';
export type IssuePriority = 'low' | 'medium' | 'high';
export type IssueSort = 'updated' | 'priority' | 'title';

export interface Issue {
  id: number;
  title: string;
  status: IssueStatus;
  priority: IssuePriority;
  /** ISO date, yyyy-mm-dd */
  updatedAt: string;
}

/** What the server understands. Every field is required: the client decides the defaults. */
export interface IssueListRequest {
  status: 'all' | IssueStatus;
  priority: 'all' | IssuePriority;
  q: string;
  sort: IssueSort;
  page: number;
}

export interface IssuePage {
  items: Issue[];
  /** The page actually returned: a page past the end is clamped to the last one. */
  page: number;
  totalPages: number;
  total: number;
}

export const PAGE_SIZE = 5;

const TITLES: Array<[string, IssueStatus, IssuePriority]> = [
  ['Login button does nothing on Safari', 'open', 'high'],
  ['Export to CSV drops the last row', 'in_progress', 'medium'],
  ['Dark theme: unreadable tooltips', 'open', 'low'],
  ['Password reset email is sent twice', 'done', 'high'],
  ['Search ignores accented letters', 'open', 'medium'],
  ['Avatar upload fails over 2 MB', 'in_progress', 'high'],
  ['Typo on the pricing page', 'done', 'low'],
  ['Session expires during login', 'open', 'high'],
  ['Pagination resets after refresh', 'in_progress', 'medium'],
  ['Slow dashboard with 1000 projects', 'open', 'high'],
  ['Wrong currency in invoices', 'done', 'medium'],
  ['Keyboard focus lost in modal', 'open', 'medium'],
  ['Broken link in the footer', 'done', 'low'],
  ['Notifications arrive out of order', 'in_progress', 'low'],
  ['Login with Google shows a blank page', 'open', 'medium'],
  ['Date picker starts on Sunday', 'open', 'low'],
  ['Duplicate projects after import', 'in_progress', 'high'],
  ['Comment editor loses formatting', 'open', 'medium'],
  ['Timezone shift in reports', 'done', 'high'],
  ['Mobile menu does not close', 'open', 'low'],
  ['Audit log misses deletions', 'in_progress', 'medium'],
  ['Billing page crashes without a card', 'open', 'high'],
  ['Onboarding checklist never completes', 'done', 'medium'],
];

// Issue N was updated N days after 2026-01-01, so "updated" order is simply id descending.
export const ISSUES: readonly Issue[] = TITLES.map(([title, status, priority], index) => ({
  id: index + 1,
  title,
  status,
  priority,
  updatedAt: new Date(Date.UTC(2026, 0, 2 + index)).toISOString().slice(0, 10),
}));

const PRIORITY_RANK: Record<IssuePriority, number> = { high: 0, medium: 1, low: 2 };

const byUpdated = (a: Issue, b: Issue) => b.updatedAt.localeCompare(a.updatedAt) || b.id - a.id;

const comparators: Record<IssueSort, (a: Issue, b: Issue) => number> = {
  updated: byUpdated,
  priority: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || byUpdated(a, b),
  title: (a, b) => a.title.localeCompare(b.title),
};

/** The server's logic, exported so tests can answer requests the same way the server would. */
export function queryIssues(issues: readonly Issue[], request: IssueListRequest): IssuePage {
  const q = request.q.trim().toLowerCase();
  const matching = issues
    .filter((issue) => request.status === 'all' || issue.status === request.status)
    .filter((issue) => request.priority === 'all' || issue.priority === request.priority)
    .filter((issue) => !q || issue.title.toLowerCase().includes(q))
    .sort(comparators[request.sort]);
  const totalPages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, request.page), totalPages);
  return {
    items: matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    page,
    totalPages,
    total: matching.length,
  };
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

export const issuesApi = {
  async list(request: IssueListRequest, signal?: AbortSignal): Promise<IssuePage> {
    await delay(500, signal);
    return queryIssues(ISSUES, request);
  },
};
