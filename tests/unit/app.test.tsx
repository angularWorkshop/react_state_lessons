import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { articleKeys, articlesApi, PAGE_SIZE, type Article, type ArticlePage } from '../../src/api/articles';
import { ArticlePager } from '../../src/components/article-pager';

// A backend that answers only when the test says so.
function createBackend(total: number) {
  const articles: Article[] = Array.from({ length: total }, (_, index) => ({ id: index + 1, title: `Article ${index + 1}` }));
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const pending: Array<{ page: number; resolve: (value: ArticlePage) => void; reject: (error: Error) => void }> = [];
  const requests: number[] = [];

  const take = (page: number) => {
    const index = pending.findIndex((item) => item.page === page);
    if (index < 0) throw new Error(`no pending request for page ${page}`);
    return pending.splice(index, 1)[0]!;
  };

  return {
    requests,
    fetchPage(page: number): Promise<ArticlePage> {
      requests.push(page);
      return new Promise((resolve, reject) => pending.push({ page, resolve, reject }));
    },
    answer(page: number) {
      const start = (page - 1) * PAGE_SIZE;
      take(page).resolve({ items: articles.slice(start, start + PAGE_SIZE), page, totalPages });
    },
    fail: (page: number) => take(page).reject(new Error('Server error')),
  };
}

let queryClient: QueryClient;
let backend: ReturnType<typeof createBackend>;

function setup(total = 11) {
  backend = createBackend(total);
  vi.spyOn(articlesApi, 'fetchPage').mockImplementation((page) => backend.fetchPage(page));
  render(
    <QueryClientProvider client={queryClient}>
      <ArticlePager />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
});

afterEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
});

const flush = () => act(() => new Promise((done) => setTimeout(done, 10)));

async function answer(page: number) {
  await act(async () => backend.answer(page));
  await flush();
}

async function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
  await flush();
}

const titles = () =>
  within(screen.getByRole('list', { name: 'Articles' }))
    .queryAllByRole('listitem')
    .map((item) => item.textContent);

async function loadFirstPage(total = 11) {
  setup(total);
  await flush();
  await answer(1);
}

describe('Pages', () => {
  it('loads the first page', async () => {
    setup();
    expect(screen.getByText('Loading…')).toBeInTheDocument();

    await flush();
    await answer(1);

    expect(titles()).toEqual(['Article 1', 'Article 2', 'Article 3']);
    expect(screen.getByText('Page 1 of 4')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
  });

  it('prefetches only the next page into the same cache entry the hook uses', async () => {
    await loadFirstPage();

    expect(backend.requests).toEqual([1, 2]);
    await answer(2);
    expect(queryClient.getQueryData(articleKeys.page(2))).toMatchObject({ page: 2 });
  });

  it('shows a prefetched page at once, without a second request', async () => {
    await loadFirstPage();
    await answer(2);

    await click('Next');

    expect(titles()).toEqual(['Article 4', 'Article 5', 'Article 6']);
    expect(screen.queryByText(/Loading/)).not.toBeInTheDocument();
    expect(backend.requests).toEqual([1, 2, 3]);
  });

  it('keeps the previous page on screen while the next one is still loading', async () => {
    await loadFirstPage();
    await answer(2);
    await click('Next');

    await click('Next');

    expect(screen.getByText('Loading page 3…')).toBeInTheDocument();
    expect(titles()).toEqual(['Article 4', 'Article 5', 'Article 6']);
    expect(screen.getByRole('list', { name: 'Articles' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();

    await answer(3);
    expect(titles()).toEqual(['Article 7', 'Article 8', 'Article 9']);
    expect(screen.getByText('Page 3 of 4')).toBeInTheDocument();
  });

  it('does not prefetch from placeholder data', async () => {
    await loadFirstPage();
    await answer(2);
    await click('Next');
    await click('Next');

    // Page 3 is not here yet: prefetching "page + 1" now would be based on page 2's data.
    expect(backend.requests).toEqual([1, 2, 3]);
    await answer(3);
    expect(backend.requests).toEqual([1, 2, 3, 4]);
  });

  it('stops at the last page and never asks for a page that does not exist', async () => {
    await loadFirstPage();
    for (const page of [2, 3, 4]) {
      await answer(page);
      await click('Next');
    }

    expect(titles()).toEqual(['Article 10', 'Article 11']);
    expect(screen.getByText('Page 4 of 4')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(backend.requests).toEqual([1, 2, 3, 4]);
  });

  it('goes back to a fresh page from the cache and does not prefetch fresh pages again', async () => {
    await loadFirstPage();
    await answer(2);
    await click('Next');
    await answer(3);

    await click('Previous');
    expect(titles()).toEqual(['Article 1', 'Article 2', 'Article 3']);
    await click('Next');
    expect(titles()).toEqual(['Article 4', 'Article 5', 'Article 6']);

    expect(backend.requests).toEqual([1, 2, 3]);
  });

  it('shows an error for a failed page and retries it', async () => {
    await loadFirstPage();
    await act(async () => backend.fail(2));
    await flush();

    await click('Next');
    // The failed prefetch is retried when the page is actually opened.
    expect(backend.requests).toEqual([1, 2, 2]);
    await act(async () => backend.fail(2));
    await flush();

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load page 2');
    await click('Retry');
    expect(backend.requests).toEqual([1, 2, 2, 2]);
    await answer(2);
    expect(titles()).toEqual(['Article 4', 'Article 5', 'Article 6']);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows "No articles" for an empty list and cannot go forward', async () => {
    await loadFirstPage(0);

    expect(screen.getByText('No articles')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(backend.requests).toEqual([1]);
  });
});
