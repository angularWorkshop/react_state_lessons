import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { BookList } from '../../src/components/book-list';
import { createBooksBackend } from '../../src/server/books-backend';
import { booksApi } from '../../src/services/books-api';

const server = createBooksBackend();

beforeEach(() => {
  server.reset();
  vi.stubGlobal('fetch', server.fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderWithStore(ui: ReactNode) {
  const store = makeStore();
  render(<Provider store={store}>{ui}</Provider>);
  return store;
}

const titles = () =>
  within(screen.getByRole('list', { name: 'Books' }))
    .getAllByRole('button')
    .map((button) => button.textContent);

const chooseGenre = (genre: string) => fireEvent.change(screen.getByRole('combobox', { name: 'Genre' }), { target: { value: genre } });

describe('API and store', () => {
  it('registers the API in the store and requests an absolute URL without a genre for "all"', async () => {
    const store = makeStore();

    const result = await store.dispatch(booksApi.endpoints.getBooks.initiate('all'));

    expect(result.data).toHaveLength(5);
    expect(store.getState()).toHaveProperty('booksApi');
    expect(server.count('GET /books?')).toBe(1);
    expect(booksApi.endpoints.getBooks.select('all')(store.getState()).status).toBe('fulfilled');
  });
});

describe('Book list', () => {
  it('shows "Loading books…" on the first load, then the books', async () => {
    render(<App />);

    expect(screen.getByText('Loading books…')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Dune' })).toBeInTheDocument();
    expect(titles()).toHaveLength(5);
    expect(screen.queryByText('Loading books…')).not.toBeInTheDocument();
  });

  it('passes the genre as a query parameter and never shows books of the previous genre', async () => {
    render(<App />);
    await screen.findByRole('button', { name: 'Dune' });

    chooseGenre('fantasy');

    expect(screen.getByText('Loading books…')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Dune' })).not.toBeInTheDocument();
    await waitFor(() => expect(titles()).toEqual(['The Hobbit', 'Earthsea']));
    expect(server.count('GET /books?genre=fantasy')).toBe(1);
  });

  it('keeps one cache entry per argument: going back to a genre does not refetch', async () => {
    render(<App />);
    await screen.findByRole('button', { name: 'Dune' });

    chooseGenre('fantasy');
    await screen.findByRole('button', { name: 'Earthsea' });
    chooseGenre('all');
    await screen.findByRole('button', { name: 'Dune' });
    chooseGenre('fantasy');
    await screen.findByRole('button', { name: 'Earthsea' });

    expect(server.count('GET /books')).toBe(2);
  });

  it('two components with the same argument share one request', async () => {
    renderWithStore(
      <>
        <BookList genre="sci-fi" />
        <BookList genre="sci-fi" />
      </>,
    );

    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Solaris' })).toHaveLength(2));
    expect(server.count('GET /books')).toBe(1);
  });

  it('Refresh refetches in the background: the list stays, "Updating…" is shown', async () => {
    render(<App />);
    await screen.findByRole('button', { name: 'Dune' });
    const release = server.hold('GET /books');

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));

    expect(await screen.findByText('Updating…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Dune' })).toBeInTheDocument();
    expect(screen.queryByText('Loading books…')).not.toBeInTheDocument();

    release();
    await waitFor(() => expect(screen.queryByText('Updating…')).not.toBeInTheDocument());
    expect(server.count('GET /books')).toBe(2);
  });

  it('shows "No books in this genre" for an empty result', async () => {
    render(<App />);
    await screen.findByRole('button', { name: 'Dune' });

    chooseGenre('poetry');

    expect(await screen.findByText('No books in this genre')).toBeInTheDocument();
  });
});

describe('Errors', () => {
  it('shows the HTTP status and retries with refetch', async () => {
    server.once('GET /books', () => ({ status: 500, body: { message: 'boom' } }));
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load books: HTTP 500');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('button', { name: 'Dune' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(server.count('GET /books')).toBe(2);
  });

  it('tells a network failure apart from an HTTP error', async () => {
    server.once('GET /books', () => ({ networkError: true }));
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load books: network error');
  });

  it('a failed refresh keeps the books that are already on screen', async () => {
    render(<App />);
    await screen.findByRole('button', { name: 'Dune' });
    server.once('GET /books', () => ({ status: 503 }));

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('HTTP 503');
    expect(titles()).toHaveLength(5);
  });
});

describe('Book details', () => {
  it('loads a book by id, caches it and reports 404 as "Book not found"', async () => {
    server.use('GET /books', () => ({ body: [{ id: 99, title: 'Ghost', author: 'Nobody', genre: 'fantasy', year: 2000 }] }));
    render(<App />);
    expect(screen.getByText('Pick a book')).toBeInTheDocument();

    fireEvent.click(await screen.findByRole('button', { name: 'Ghost' }));
    expect(screen.getByText('Loading details…')).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('Book not found');
    expect(server.count('GET /books/99')).toBe(1);
  });

  it('switching between two books uses the cache the second time', async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: 'Dune' }));
    expect(await screen.findByRole('heading', { name: 'Dune' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Solaris' }));
    expect(await screen.findByRole('heading', { name: 'Solaris' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dune' }));

    expect(screen.getByRole('heading', { name: 'Dune' })).toBeInTheDocument();
    expect(screen.getByText('Frank Herbert, 1965')).toBeInTheDocument();
    expect(server.count('GET /books/2')).toBe(1);
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses fetchBaseQuery and generated hooks, components never call fetch', () => {
    expect(read('src/services/books-api.ts')).toMatch(/fetchBaseQuery\(\s*\{\s*baseUrl:\s*API_URL/);
    for (const file of ['src/components/book-list.tsx', 'src/components/book-details.tsx']) {
      expect(read(file)).not.toMatch(/\bfetch\(/);
    }
    expect(read('src/components/book-list.tsx')).toMatch(/useGetBooksQuery\(/);
    expect(read('src/components/book-details.tsx')).toMatch(/useGetBookQuery\(/);
  });
});
