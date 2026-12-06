import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { BookShelf } from '../../src/features/books/book-shelf';
import { bookAdded, favoriteToggled } from '../../src/features/books/books-slice';
import { PREFERENCES_KEY, themeToggled } from '../../src/features/preferences/preferences-slice';
import { renderWithProviders } from '../../src/test-utils/render-with-providers';

const DUNE = { id: 'd1', title: 'Dune', author: 'Frank Herbert', favorite: true };
const SOLARIS = { id: 's1', title: 'Solaris', author: 'Stanisław Lem', favorite: false };

const bookTitles = (container: HTMLElement = document.body) =>
  within(within(container).getByRole('list', { name: 'Books' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent?.split(' — ')[0]);

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('makeStore', () => {
  it('returns a fresh store with the initial state on every call', () => {
    const first = makeStore();
    const second = makeStore();
    first.dispatch(bookAdded({ title: 'Only in the first', author: 'A' }));

    expect(first).not.toBe(second);
    expect(first.getState().books.items).toHaveLength(3);
    expect(second.getState().books.items).toHaveLength(2);
    expect(second.getState().preferences).toEqual({ theme: 'light', favoritesOnly: false });
  });

  it('accepts a partial preloadedState; other slices keep their defaults', () => {
    const store = makeStore({ preferences: { theme: 'dark', favoritesOnly: true } });

    expect(store.getState().preferences).toEqual({ theme: 'dark', favoritesOnly: true });
    expect(store.getState().books.items.map((book) => book.id)).toEqual(['b1', 'b2']);
  });

  it('every store has its own preferences listener: one write per change, from that store', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const stores = [makeStore(), makeStore(), makeStore({ preferences: { theme: 'dark', favoritesOnly: false } })];

    stores[0]!.dispatch(themeToggled());
    expect(setItem).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem(PREFERENCES_KEY)!)).toEqual({ theme: 'dark', favoritesOnly: false });

    stores[2]!.dispatch(themeToggled());
    expect(setItem).toHaveBeenCalledTimes(2);
    expect(JSON.parse(localStorage.getItem(PREFERENCES_KEY)!).theme).toBe('light');

    stores[1]!.dispatch(favoriteToggled('b1'));
    expect(setItem).toHaveBeenCalledTimes(2);
  });

  it('has no global side effects: no window listeners, no setupListeners', () => {
    const addEventListener = vi.spyOn(window, 'addEventListener');
    const store = makeStore();
    store.dispatch(themeToggled());
    makeStore();

    expect(addEventListener).not.toHaveBeenCalled();
    const code = readFileSync(resolve(process.cwd(), 'src/app/store.ts'), 'utf8').replace(/\/\/.*$/gm, '');
    expect(code).not.toMatch(/setupListeners/);
  });
});

describe('renderWithProviders', () => {
  it('renders inside a Provider with a fresh store and returns it with the render result', () => {
    const result = renderWithProviders(<BookShelf />);

    expect(result.store.getState().books.items).toHaveLength(2);
    expect(result.getByText('Favorites: 1')).toBeInTheDocument();
    expect(result.container).toBeInstanceOf(HTMLElement);
    expect(typeof result.unmount).toBe('function');
    expect(typeof result.rerender).toBe('function');
  });

  it('builds the store from preloadedState', () => {
    const { store } = renderWithProviders(<BookShelf />, {
      preloadedState: { books: { items: [DUNE, SOLARIS] }, preferences: { theme: 'dark', favoritesOnly: true } },
    });

    expect(bookTitles()).toEqual(['Dune']);
    expect(screen.getByRole('region', { name: 'Bookshelf' })).toHaveAttribute('data-theme', 'dark');
    expect(store.getState().books.items).toEqual([DUNE, SOLARIS]);
  });

  it('uses a ready-made store and returns that same store', () => {
    const prepared = makeStore({ books: { items: [SOLARIS] } });
    prepared.dispatch(favoriteToggled('s1'));

    const { store } = renderWithProviders(<BookShelf />, { store: prepared });

    expect(store).toBe(prepared);
    expect(screen.getByRole('button', { name: 'Favorite Solaris' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('clicks in the UI update the returned store, and store updates reach the UI', () => {
    const { store } = renderWithProviders(<BookShelf />);

    fireEvent.click(screen.getByRole('button', { name: 'Favorite Refactoring' }));
    fireEvent.click(screen.getByRole('button', { name: 'Dark theme' }));
    expect(store.getState().books.items[0]!.favorite).toBe(true);
    expect(store.getState().preferences.theme).toBe('dark');
    expect(JSON.parse(localStorage.getItem(PREFERENCES_KEY)!).theme).toBe('dark');

    act(() => {
      store.dispatch(bookAdded({ title: '  Dune ', author: 'Frank Herbert' }));
    });
    expect(bookTitles()).toEqual(['Refactoring', 'The Pragmatic Programmer', 'Dune']);
  });

  it('two renders get two independent stores', () => {
    const first = renderWithProviders(<BookShelf />);
    const second = renderWithProviders(<BookShelf />);
    expect(first.store).not.toBe(second.store);

    fireEvent.click(within(first.container).getByRole('button', { name: 'Favorite Refactoring' }));
    expect(within(first.container).getByText('Favorites: 2')).toBeInTheDocument();
    expect(within(second.container).getByText('Favorites: 1')).toBeInTheDocument();
  });

  it('rerender keeps the Provider and the same store', () => {
    const { store, rerender } = renderWithProviders(<BookShelf />);
    fireEvent.click(screen.getByRole('button', { name: 'Favorite Refactoring' }));

    rerender(
      <div>
        <h2>Rerendered</h2>
        <BookShelf />
      </div>,
    );
    expect(screen.getByRole('heading', { name: 'Rerendered' })).toBeInTheDocument();
    expect(screen.getByText('Favorites: 2')).toBeInTheDocument();
    expect(store.getState().books.items[0]!.favorite).toBe(true);
  });

  it('passes other render options through to Testing Library', () => {
    const host = document.createElement('section');
    host.setAttribute('aria-label', 'Custom host');
    document.body.appendChild(host);

    const { container } = renderWithProviders(<BookShelf />, { container: host });

    expect(container).toBe(host);
    expect(within(host).getByText('Favorites: 1')).toBeInTheDocument();
  });

  it('uses the `wrapper` option instead of wrapping the element by hand', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/test-utils/render-with-providers.tsx'), 'utf8');
    expect(source).toMatch(/wrapper\s*:/);
    expect(source).toMatch(/makeStore\(/);
  });
});

describe('App', () => {
  it('starts with the preferences saved in localStorage', () => {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify({ theme: 'dark', favoritesOnly: true }));
    render(<App />);

    expect(screen.getByRole('button', { name: 'Dark theme' })).toHaveAttribute('aria-pressed', 'true');
    expect(bookTitles()).toEqual(['The Pragmatic Programmer']);
  });
});
