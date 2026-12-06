import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';

import { makeStore } from '../../src/app/store';
import { Feed } from '../../src/components/feed';
import { PostDetails } from '../../src/components/post-details';
import { UNREAD_POLL_MS, UnreadBadge } from '../../src/components/unread-badge';
import { createFeedBackend } from '../../src/server/feed-backend';
import { App } from '../../src/App';

const server = createFeedBackend();

beforeEach(() => {
  server.reset();
  vi.stubGlobal('fetch', server.fetch);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const settle = () => act(() => new Promise((done) => setTimeout(done, 80)));
const titles = () =>
  within(screen.getByRole('list', { name: 'Posts' }))
    .queryAllByRole('button')
    .map((button) => button.textContent);

function renderFeed() {
  const store = makeStore();
  const onOpen = vi.fn();
  render(
    <Provider store={store}>
      <Feed onOpen={onOpen} />
    </Provider>,
  );
  return { store, onOpen };
}

async function loadMore(expectedCount: number) {
  fireEvent.click(screen.getByRole('button', { name: 'Load more' }));
  await waitFor(() => expect(titles()).toHaveLength(expectedCount));
}

describe('Pagination with merge', () => {
  it('loads the first page of the "all" tag', async () => {
    renderFeed();

    expect(screen.getByText('Loading posts…')).toBeInTheDocument();
    await waitFor(() => expect(titles()).toEqual(['Post 7', 'Post 6', 'Post 5']));
    expect(server.count('GET /posts?tag=all&page=1')).toBe(1);
    expect(screen.getByRole('button', { name: 'Load more' })).toBeEnabled();
  });

  it('"Load more" appends the next page to the same cache entry', async () => {
    const { store } = renderFeed();
    await waitFor(() => expect(titles()).toHaveLength(3));

    await loadMore(6);

    expect(titles()).toEqual(['Post 7', 'Post 6', 'Post 5', 'Post 4', 'Post 3', 'Post 2']);
    expect(server.count('GET /posts?tag=all&page=2')).toBe(1);
    const feedKeys = Object.keys(store.getState().feedApi.queries).filter((key) => key.startsWith('getFeed'));
    expect(feedKeys).toHaveLength(1);
  });

  it('keeps the loaded posts and disables "Load more" while the next page is loading', async () => {
    renderFeed();
    await waitFor(() => expect(titles()).toHaveLength(3));
    const release = server.hold('GET /posts');

    fireEvent.click(screen.getByRole('button', { name: 'Load more' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Load more' })).toBeDisabled());
    expect(titles()).toHaveLength(3);
    expect(screen.queryByText('Loading posts…')).not.toBeInTheDocument();
    release();
    await waitFor(() => expect(titles()).toHaveLength(6));
  });

  it('hides "Load more" after the last page', async () => {
    renderFeed();
    await waitFor(() => expect(titles()).toHaveLength(3));
    await loadMore(6);
    await loadMore(7);

    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
  });

  it('skips a post that moved to the next page because a new one was published', async () => {
    renderFeed();
    await waitFor(() => expect(titles()).toHaveLength(3));
    server.publish('react');

    fireEvent.click(screen.getByRole('button', { name: 'Load more' }));
    await waitFor(() => expect(server.count('GET /posts?tag=all&page=2')).toBe(1));
    await settle();

    expect(titles()).toEqual(['Post 7', 'Post 6', 'Post 5', 'Post 4', 'Post 3']);
  });

  it('a tag has its own list, and coming back starts from page one without mixing tags', async () => {
    renderFeed();
    await waitFor(() => expect(titles()).toHaveLength(3));
    await loadMore(6);

    fireEvent.click(screen.getByRole('button', { name: 'redux' }));
    expect(screen.getByText('Loading posts…')).toBeInTheDocument();
    await waitFor(() => expect(titles()).toEqual(['Post 6', 'Post 3']));
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'all' }));
    await waitFor(() => expect(server.count('GET /posts?tag=all&page=1')).toBe(2));
    await settle();
    expect(titles()).toEqual(['Post 7', 'Post 6', 'Post 5']);
  });
});

describe('skipToken and prefetch', () => {
  it('does not request a post until one is selected', async () => {
    render(
      <Provider store={makeStore()}>
        <PostDetails id={null} />
      </Provider>,
    );
    await settle();

    expect(screen.getByText('Select a post')).toBeInTheDocument();
    expect(server.count('GET /posts/:id')).toBe(0);
  });

  it('hovering a title prefetches the post, so opening it needs no loading state', async () => {
    render(<App />);
    const title = await screen.findByRole('button', { name: 'Post 6' });

    fireEvent.mouseEnter(title);
    await waitFor(() => expect(server.count('GET /posts/6')).toBe(1));
    await settle();
    fireEvent.click(title);

    expect(screen.queryByText('Loading post…')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Post 6' })).toBeInTheDocument();
    expect(server.count('GET /posts/6')).toBe(1);
  });
});

describe('Polling', () => {
  async function renderBadge() {
    vi.useFakeTimers();
    const view = render(
      <Provider store={makeStore()}>
        <UnreadBadge />
      </Provider>,
    );
    await act(() => vi.advanceTimersByTimeAsync(50));
    return view;
  }

  const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

  it(`polls the unread counter every ${UNREAD_POLL_MS} ms`, async () => {
    await renderBadge();
    expect(screen.getByText('Unread: 0')).toBeInTheDocument();

    server.setUnread(4);
    await advance(UNREAD_POLL_MS);
    expect(screen.getByText('Unread: 4')).toBeInTheDocument();

    await advance(UNREAD_POLL_MS * 2);
    expect(server.count('GET /notifications/unread')).toBe(4);
  });

  it('"Live updates" off stops polling but keeps the last value; unmounting stops it too', async () => {
    const view = await renderBadge();
    server.setUnread(2);
    await advance(UNREAD_POLL_MS);
    expect(screen.getByText('Unread: 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Live updates' }));
    await advance(UNREAD_POLL_MS * 3);
    expect(server.count('GET /notifications/unread')).toBe(2);
    expect(screen.getByText('Unread: 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Live updates' }));
    await advance(UNREAD_POLL_MS);
    expect(server.count('GET /notifications/unread')).toBe(3);

    view.unmount();
    await advance(UNREAD_POLL_MS * 3);
    expect(server.count('GET /notifications/unread')).toBe(3);
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses the RTK Query options for pages, skipping, prefetching and polling', () => {
    const api = read('src/services/feed-api.ts');
    for (const option of ['serializeQueryArgs', 'merge', 'forceRefetch']) expect(api).toMatch(new RegExp(option));
    expect(read('src/components/post-details.tsx')).toMatch(/skipToken/);
    expect(read('src/components/feed.tsx')).toMatch(/usePrefetch\(\s*['"]getPost['"]/);
    expect(read('src/components/unread-badge.tsx')).toMatch(/pollingInterval/);
  });
});
