import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { productKeys } from '../../src/api/product-keys';
import { calls, resetCalls } from '../../src/api/products';
import { ProductsPage } from '../../src/components/products-page';

let queryClient: QueryClient;

beforeEach(() => {
  resetCalls();
  // A fresh cache per test. retry: false — a failed request fails at once;
  // gcTime: Infinity — nothing is garbage-collected in the middle of a test.
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
});

afterEach(() => {
  queryClient.clear();
});

async function renderLoaded() {
  render(
    <QueryClientProvider client={queryClient}>
      <ProductsPage />
    </QueryClientProvider>,
  );
  await screen.findByRole('button', { name: 'Clean Code' });
}

const listCalls = () => calls.filter((call) => call.startsWith('list'));
const detailCalls = () => calls.filter((call) => call.startsWith('detail'));
const search = (value: string) => fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), { target: { value } });

describe('Query key factory', () => {
  it('builds keys from general to specific', () => {
    expect(productKeys.all).toEqual(['products']);
    expect(productKeys.lists()).toEqual(['products', 'list']);
    expect(productKeys.list({ category: 'books', search: '' })).toEqual([
      'products',
      'list',
      { category: 'books', search: '' },
    ]);
    expect(productKeys.details()).toEqual(['products', 'detail']);
    expect(productKeys.detail(3)).toEqual(['products', 'detail', 3]);
  });

  it('puts normalized filters into the list key', () => {
    expect(productKeys.list({ category: 'all', search: '  Chess ' })).toEqual(
      productKeys.list({ category: 'all', search: 'chess' }),
    );
  });
});

describe('List cache', () => {
  it('loads a separate list per category', async () => {
    await renderLoaded();

    fireEvent.click(screen.getByRole('button', { name: 'games' }));

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Clean Code' })).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Chess' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'games' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps the previous list on screen with "Updating…" while the next one loads', async () => {
    await renderLoaded();

    fireEvent.click(screen.getByRole('button', { name: 'books' }));

    expect(screen.getByText('Updating…')).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go board' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Updating…')).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Go board' })).not.toBeInTheDocument();
  });

  it('does not refetch a category that is still fresh', async () => {
    await renderLoaded();

    fireEvent.click(screen.getByRole('button', { name: 'books' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Chess' })).not.toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'all' }));
    await screen.findByRole('button', { name: 'Chess' });

    expect(listCalls()).toEqual(['list all ""', 'list books ""']);
  });

  it('sends the normalized search and reuses the cache for the same normalized value', async () => {
    await renderLoaded();

    search('Chess');
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Clean Code' })).not.toBeInTheDocument());
    search('  chess ');
    search('CHESS');
    await screen.findByRole('button', { name: 'Chess puzzles' });

    expect(listCalls()).toEqual(['list all ""', 'list all "chess"']);
  });

  it('shows "No products" for an empty result, but not while the old list is on screen', async () => {
    await renderLoaded();

    search('zzz');
    expect(screen.queryByText('No products')).not.toBeInTheDocument();

    expect(await screen.findByText('No products')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clean Code' })).not.toBeInTheDocument();
  });
});

describe('Details and invalidation', () => {
  it('loads details per product id and serves a repeated visit from the cache', async () => {
    await renderLoaded();

    fireEvent.click(screen.getByRole('button', { name: 'Chess' }));
    expect(await screen.findByRole('heading', { name: 'Chess' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Refactoring' }));
    expect(await screen.findByRole('heading', { name: 'Refactoring' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Chess' }));

    expect(screen.getByRole('heading', { name: 'Chess' })).toBeInTheDocument();
    expect(detailCalls()).toEqual(['detail 3', 'detail 2']);
  });

  it('"Refresh list" refetches the active list and leaves the open card alone', async () => {
    await renderLoaded();
    fireEvent.click(screen.getByRole('button', { name: 'Chess' }));
    await screen.findByRole('heading', { name: 'Chess' });

    fireEvent.click(screen.getByRole('button', { name: 'Refresh list' }));

    await waitFor(() => expect(listCalls()).toEqual(['list all ""', 'list all ""']));
    expect(detailCalls()).toEqual(['detail 3']);
  });

  it('"Refresh list" marks inactive lists stale and does not touch details', async () => {
    await renderLoaded();
    fireEvent.click(screen.getByRole('button', { name: 'books' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Chess' })).not.toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Refactoring' }));
    await screen.findByRole('heading', { name: 'Refactoring' });
    fireEvent.click(screen.getByRole('button', { name: 'all' }));
    await screen.findByRole('button', { name: 'Chess' });

    fireEvent.click(screen.getByRole('button', { name: 'Refresh list' }));

    const booksList = queryClient.getQueryState(productKeys.list({ category: 'books', search: '' }));
    expect(booksList?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(productKeys.detail(2))?.isInvalidated).toBe(false);
    // An inactive query is only marked stale. It is refetched when somebody uses it again.
    await waitFor(() => expect(listCalls()).toEqual(['list all ""', 'list books ""', 'list all ""']));
  });
});

describe('Source checks', () => {
  it('components take every key from the factory', () => {
    for (const file of ['product-catalog', 'product-details']) {
      const source = readFileSync(resolve(process.cwd(), `src/components/${file}.tsx`), 'utf8');
      expect(source).toMatch(/productKeys\./);
      expect(source).not.toMatch(/queryKey:\s*\[/);
    }
  });
});
