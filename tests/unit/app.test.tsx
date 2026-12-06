import { QueryClient, QueryClientProvider, type InfiniteData } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { commentKeys, commentsApi, pageAt, type Comment, type CommentPage } from '../../src/api/comments';
import { CommentFeed } from '../../src/components/comment-feed';

// A backend that answers a page only when the test says so.
function createBackend(total: number) {
  const comments: Comment[] = Array.from({ length: total }, (_, index) => ({ id: index + 1, text: `Comment ${index + 1}` }));
  const pending: Array<{ cursor: number; resolve: (page: CommentPage) => void; reject: (error: Error) => void }> = [];
  const requests: number[] = [];

  const take = (cursor: number) => {
    const index = pending.findIndex((item) => item.cursor === cursor);
    if (index < 0) throw new Error(`no pending request for cursor ${cursor}`);
    return pending.splice(index, 1)[0]!;
  };

  return {
    requests,
    fetchPage(cursor: number): Promise<CommentPage> {
      requests.push(cursor);
      return new Promise((resolve, reject) => pending.push({ cursor, resolve, reject }));
    },
    answer: (cursor: number) => take(cursor).resolve(pageAt(comments, cursor)),
    fail: (cursor: number) => take(cursor).reject(new Error('Server error')),
  };
}

let queryClient: QueryClient;
let backend: ReturnType<typeof createBackend>;

beforeEach(() => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
});

afterEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
});

const flush = () => act(() => new Promise((done) => setTimeout(done, 10)));

async function answer(cursor: number) {
  await act(async () => backend.answer(cursor));
  await flush();
}

async function fail(cursor: number) {
  await act(async () => backend.fail(cursor));
  await flush();
}

async function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
  await flush();
}

async function setup(total = 14) {
  backend = createBackend(total);
  vi.spyOn(commentsApi, 'fetchPage').mockImplementation((cursor) => backend.fetchPage(cursor));
  render(
    <QueryClientProvider client={queryClient}>
      <CommentFeed />
    </QueryClientProvider>,
  );
  await flush();
}

const texts = () =>
  within(screen.getByRole('list', { name: 'Comments' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent);

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => `Comment ${from + index}`);

async function loadPages(cursors: number[]) {
  await answer(cursors[0]!);
  for (const cursor of cursors.slice(1)) {
    await click('Load more');
    await answer(cursor);
  }
}

describe('Infinite feed', () => {
  it('loads the first page from the initial cursor', async () => {
    await setup();
    expect(screen.getByText('Loading comments…')).toBeInTheDocument();

    await answer(0);

    expect(texts()).toEqual(range(1, 3));
    expect(backend.requests).toEqual([0]);
    expect(screen.queryByRole('button', { name: 'Load previous' })).not.toBeInTheDocument();
  });

  it('"Load more" appends the next page and is disabled while it loads', async () => {
    await setup();
    await answer(0);

    await click('Load more');
    expect(screen.getByRole('button', { name: 'Loading more…' })).toBeDisabled();
    expect(texts()).toEqual(range(1, 3));

    await answer(3);
    expect(texts()).toEqual(range(1, 6));
    expect(backend.requests).toEqual([0, 3]);
  });

  it('two quick clicks load the next page once', async () => {
    await setup();
    await answer(0);

    const button = screen.getByRole('button', { name: 'Load more' });
    fireEvent.click(button);
    fireEvent.click(button);
    await flush();

    expect(backend.requests).toEqual([0, 3]);
    await answer(3);
    expect(texts()).toEqual(range(1, 6));
  });

  it('stops at the end: no button, "No more comments", no extra request', async () => {
    await setup(8);
    await loadPages([0, 3, 6]);

    expect(texts()).toEqual(range(1, 8));
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
    expect(screen.getByText('No more comments')).toBeInTheDocument();
    expect(backend.requests).toEqual([0, 3, 6]);
  });

  it('shows "No comments yet" for an empty feed', async () => {
    await setup(0);
    await answer(0);

    expect(screen.getByText('No comments yet')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
    expect(screen.queryByText('No more comments')).not.toBeInTheDocument();
  });

  it('shows an error with "Retry" when the first page fails', async () => {
    await setup();
    await fail(0);

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load comments');
    await click('Retry');
    await answer(0);
    expect(texts()).toEqual(range(1, 3));
  });

  it('keeps loaded comments when the next page fails and retries the same cursor', async () => {
    await setup();
    await answer(0);
    await click('Load more');
    await fail(3);

    expect(texts()).toEqual(range(1, 3));
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load more');

    await click('Load more');
    await answer(3);
    expect(texts()).toEqual(range(1, 6));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(backend.requests).toEqual([0, 3, 3]);
  });
});

describe('maxPages', () => {
  it('keeps at most 3 pages: the oldest page is dropped and can be loaded back', async () => {
    await setup();
    await loadPages([0, 3, 6, 9]);

    expect(texts()).toEqual(range(4, 12));
    expect(queryClient.getQueryData<InfiniteData<CommentPage, number>>(commentKeys.feed())?.pages).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Load previous' })).toBeInTheDocument();
  });

  it('"Load previous" brings the first page back and drops the last one', async () => {
    await setup();
    await loadPages([0, 3, 6, 9]);

    await click('Load previous');
    expect(screen.getByRole('button', { name: 'Loading previous…' })).toBeDisabled();
    await answer(0);

    expect(texts()).toEqual(range(1, 9));
    expect(screen.queryByRole('button', { name: 'Load previous' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Load more' })).toBeInTheDocument();
    expect(backend.requests).toEqual([0, 3, 6, 9, 0]);
  });
});
