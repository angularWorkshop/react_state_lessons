import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { ISSUES, issuesApi, queryIssues, type IssueListRequest, type IssuePage } from '../../src/api/issues';
import { IssueTable } from '../../src/components/issue-table';
import { issueKeys, issueListQuery } from '../../src/queries/issue-queries';
import { DEFAULT_PARAMS, parseIssueParams, serializeIssueParams } from '../../src/url/issue-params';

// A backend that answers only when the test says so, with the same logic as the real server.
function createBackend() {
  const requests: IssueListRequest[] = [];
  const pending: Array<{ request: IssueListRequest; resolve: (page: IssuePage) => void; reject: (error: Error) => void }> =
    [];

  const take = (match: Partial<IssueListRequest>) => {
    const index = pending.findIndex((item) =>
      Object.entries(match).every(([key, value]) => item.request[key as keyof IssueListRequest] === value),
    );
    if (index < 0) throw new Error(`no pending request for ${JSON.stringify(match)}`);
    return pending.splice(index, 1)[0]!;
  };

  return {
    requests,
    list(request: IssueListRequest): Promise<IssuePage> {
      requests.push(request);
      return new Promise((resolvePage, reject) => pending.push({ request, resolve: resolvePage, reject }));
    },
    answer(match: Partial<IssueListRequest>) {
      const item = take(match);
      item.resolve(queryIssues(ISSUES, item.request));
    },
    fail: (match: Partial<IssueListRequest>) => take(match).reject(new Error('Server error')),
  };
}

let queryClient: QueryClient;
let backend: ReturnType<typeof createBackend>;

/** Puts the page at `path` without creating a history entry. */
const openAt = (path: string) => window.history.replaceState(null, '', path);

/** What the browser does on Back / Forward: the URL is already changed, then popstate fires. */
async function goBack(path: string) {
  await act(async () => {
    window.history.replaceState(null, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await flush();
}

const flush = () => act(() => new Promise((done) => setTimeout(done, 10)));

async function answer(match: Partial<IssueListRequest>) {
  await act(async () => backend.answer(match));
  await flush();
}

function setup(path = '/') {
  openAt(path);
  render(
    <QueryClientProvider client={queryClient}>
      <IssueTable />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  backend = createBackend();
  vi.spyOn(issuesApi, 'list').mockImplementation((request) => backend.list(request));
});

afterEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
  openAt('/');
});

const titles = () =>
  within(screen.getByRole('table', { name: 'Issues' }))
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.querySelector('td')!.textContent);

/** Titles the server would return for these params. */
const expected = (patch: Partial<IssueListRequest>) =>
  queryIssues(ISSUES, { ...DEFAULT_PARAMS, ...patch }).items.map((issue) => issue.title);

const pages = () => backend.requests.map((request) => request.page);

async function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
  await flush();
}

async function loadFirstPage(path = '/') {
  setup(path);
  await flush();
  await answer({ page: 1 });
}

describe('URL params', () => {
  it('parses every field on its own and falls back to the default for broken values', () => {
    expect(parseIssueParams('')).toEqual(DEFAULT_PARAMS);
    expect(parseIssueParams('?status=zzz&priority=high&q=%20login%20&sort=title&page=abc')).toEqual({
      status: 'all',
      priority: 'high',
      q: 'login',
      sort: 'title',
      page: 1,
    });
    expect(parseIssueParams('?status=in_progress&sort=nope&page=4')).toEqual({
      ...DEFAULT_PARAMS,
      status: 'in_progress',
      page: 4,
    });
    for (const page of ['0', '-2', '1.5', '%203', '', '1e3']) {
      expect(parseIssueParams(`?page=${page}`).page).toBe(1);
    }
  });

  it('serializes without defaults, in a fixed order, keeping foreign params', () => {
    expect(serializeIssueParams(DEFAULT_PARAMS)).toBe('');
    expect(serializeIssueParams({ ...DEFAULT_PARAMS, q: '   ' }, '?utm_source=mail')).toBe('?utm_source=mail');

    const params = { page: 2, sort: 'title', q: ' bug ', priority: 'low', status: 'open' } as const;
    expect(serializeIssueParams(params, '?utm_source=mail&page=9')).toBe(
      '?utm_source=mail&status=open&priority=low&q=bug&sort=title&page=2',
    );
    expect(parseIssueParams(serializeIssueParams(params))).toEqual({ ...params, q: 'bug' });
  });
});

describe('Query options', () => {
  it('builds the key from parsed params, so equivalent URLs share one cache entry', async () => {
    const broken = issueListQuery(parseIssueParams('?page=abc&utm_source=x&sort=zzz'));
    const clean = issueListQuery(parseIssueParams(''));
    expect(broken.queryKey).toEqual(issueKeys.list(DEFAULT_PARAMS));
    expect(broken.queryKey).toEqual(clean.queryKey);
    expect(issueKeys.list(DEFAULT_PARAMS).slice(0, 2)).toEqual(['issues', 'list']);
    expect(Number(clean.staleTime)).toBeGreaterThan(0);

    const request = { ...DEFAULT_PARAMS, status: 'open' as const };
    const fetching = queryClient.fetchQuery(issueListQuery(request));
    await flush();
    expect(backend.requests).toEqual([request]);
    backend.answer({ status: 'open' });
    await expect(fetching).resolves.toMatchObject({ page: 1, total: 11 });
  });
});

describe('Issue table', () => {
  it('loads the first page and prefetches the second one', async () => {
    setup();
    expect(screen.getByText('Loading issues…')).toBeInTheDocument();
    await flush();
    expect(backend.requests).toEqual([DEFAULT_PARAMS]);

    await answer({ page: 1 });
    expect(titles()).toEqual(expected({}));
    expect(screen.getByText('Page 1 of 5')).toBeInTheDocument();
    expect(screen.getByText(/Found: 23/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(backend.requests).toEqual([DEFAULT_PARAMS, { ...DEFAULT_PARAMS, page: 2 }]);
  });

  it('rewrites a broken or non-canonical URL with replaceState and makes one request for it', async () => {
    openAt('/?status=zzz&page=abc&utm_source=mail');
    const length = window.history.length;
    setup('/?status=zzz&page=abc&utm_source=mail');
    await flush();

    expect(window.location.search).toBe('?utm_source=mail');
    expect(window.history.length).toBe(length);
    expect(backend.requests).toEqual([DEFAULT_PARAMS]);

    await answer({ page: 1 });
    expect(titles()).toEqual(expected({}));
  });

  it('pushes a history entry on a filter change and starts from the first page', async () => {
    setup('/?page=3&status=open');
    await flush();
    expect(window.location.search).toBe('?status=open&page=3');
    await answer({ status: 'open', page: 3 });
    const length = window.history.length;

    fireEvent.change(screen.getByRole('combobox', { name: 'Priority' }), { target: { value: 'high' } });
    await flush();

    expect(window.location.search).toBe('?status=open&priority=high');
    expect(window.history.length).toBe(length + 1);
    expect(backend.requests.at(-1)).toEqual({ ...DEFAULT_PARAMS, status: 'open', priority: 'high', page: 1 });
    await answer({ priority: 'high' });
    expect(titles()).toEqual(expected({ status: 'open', priority: 'high' }));
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
  });

  it('changes the sort, resets the page and shows the server order', async () => {
    setup('/?page=2');
    await flush();
    await answer({ page: 2 });

    fireEvent.change(screen.getByRole('combobox', { name: 'Sort' }), { target: { value: 'title' } });
    await flush();
    expect(window.location.search).toBe('?sort=title');
    expect(backend.requests.at(-1)).toEqual({ ...DEFAULT_PARAMS, sort: 'title' });

    await answer({ sort: 'title', page: 1 });
    expect(titles()).toEqual(expected({ sort: 'title' }));
    expect(titles()[0]).toBe('Audit log misses deletions');
  });

  it('searches on submit with a trimmed query and shows the URL value again after Back', async () => {
    await loadFirstPage();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), { target: { value: '  login ' } });
    expect(window.location.search).toBe('');
    await click('Search');

    expect(window.location.search).toBe('?q=login');
    await answer({ q: 'login' });
    expect(titles()).toEqual(expected({ q: 'login' }));
    expect(titles()).toHaveLength(3);

    await goBack('/');
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveValue('');
    expect(titles()).toEqual(expected({}));
  });

  it('keeps the old rows while the next page loads and never prefetches from placeholder data', async () => {
    await loadFirstPage();
    await answer({ page: 2 });
    await click('Next');
    expect(titles()).toEqual(expected({ page: 2 }));
    expect(pages()).toEqual([1, 2, 3]);

    await click('Next');
    expect(window.location.search).toBe('?page=3');
    expect(titles()).toEqual(expected({ page: 2 }));
    expect(screen.getByRole('table', { name: 'Issues' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText(/Loading page 3…/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.queryByText('Loading issues…')).not.toBeInTheDocument();
    // The running prefetch of page 3 is reused, and nothing is prefetched from page 2's data.
    expect(pages()).toEqual([1, 2, 3]);

    await answer({ page: 3 });
    expect(titles()).toEqual(expected({ page: 3 }));
    expect(screen.getByRole('table', { name: 'Issues' })).toHaveAttribute('aria-busy', 'false');
    expect(pages()).toEqual([1, 2, 3, 4]);
  });

  it('does not prefetch past the last page and shows the clamped page from the server', async () => {
    setup('/?page=9');
    await flush();
    await answer({ page: 9 });

    expect(screen.getByText('Page 5 of 5')).toBeInTheDocument();
    expect(titles()).toEqual(expected({ page: 5 }));
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(pages()).toEqual([9]);
  });

  it('restores pages from the cache on Back and Forward without new requests', async () => {
    await loadFirstPage();
    await answer({ page: 2 });
    await click('Next');
    await answer({ page: 3 });
    const before = backend.requests.length;

    await goBack('/');
    expect(screen.queryByText(/Loading/)).not.toBeInTheDocument();
    expect(titles()).toEqual(expected({}));

    await goBack('/?page=2');
    expect(titles()).toEqual(expected({ page: 2 }));
    expect(backend.requests).toHaveLength(before);
  });

  it('shows an error with Retry', async () => {
    setup();
    await flush();
    await act(async () => backend.fail({ page: 1 }));
    await flush();

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load issues');
    await click('Retry');
    expect(backend.requests).toHaveLength(2);
    await answer({ page: 1 });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(titles()).toEqual(expected({}));
  });

  it('shows an empty state whose Reset filters goes back to the defaults', async () => {
    setup('/?status=done&q=nothing-here');
    await flush();
    await answer({ status: 'done' });
    expect(screen.getByText(/No issues match the filters/)).toBeInTheDocument();
    const length = window.history.length;

    await click('Reset filters');
    expect(window.location.search).toBe('');
    expect(window.history.length).toBe(length + 1);
    await answer({ status: 'all', page: 1 });
    expect(titles()).toEqual(expected({}));
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), 'src', file), 'utf8');

  it('keeps no copy of the params in React state and builds queries in one place', () => {
    const hook = read('url/use-issue-params.ts');
    expect(hook).toMatch(/useLocationSearch\(/);
    expect(hook).not.toMatch(/useState/);

    const queries = read('queries/issue-queries.ts');
    expect(queries).toMatch(/keepPreviousData/);
    expect(queries).toMatch(/issueKeys\.list\(/);

    const table = read('components/issue-table.tsx');
    expect(table).not.toMatch(/issuesApi/);
    expect(table).not.toMatch(/window\.history/);
  });
});
