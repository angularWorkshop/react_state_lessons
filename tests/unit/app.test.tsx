import '@testing-library/jest-dom/vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react';

import { App } from '../../src/App';
import { PRODUCTS, type Product } from '../../src/data/products';
import {
  DEFAULT_PARAMS,
  parseCatalogParams,
  selectCatalog,
  serializeCatalogParams,
} from '../../src/url/catalog-params';
import { navigate, useLocationSearch } from '../../src/url/location-store';
import { useCatalogParams } from '../../src/url/use-catalog-params';

/** Puts the page at `path` without creating a history entry. */
const openAt = (path: string) => window.history.replaceState(null, '', path);

/** What the browser does on Back / Forward: the URL is already changed, then popstate fires. */
const popTo = (path: string) =>
  act(() => {
    window.history.replaceState(null, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  });

const productNames = () =>
  within(screen.getByRole('list', { name: 'Products' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent?.split(' — ')[0]);

beforeEach(() => {
  openAt('/');
});

describe('parseCatalogParams and serializeCatalogParams', () => {
  it('falls back to defaults field by field for missing or broken values', () => {
    expect(parseCatalogParams('')).toEqual(DEFAULT_PARAMS);
    expect(parseCatalogParams('?category=toys&stock=yes&sort=random&page=abc')).toEqual(DEFAULT_PARAMS);
    for (const page of ['0', '-2', '2.5', '1e3', '', ' 3']) {
      expect(parseCatalogParams(`?page=${page}`).page).toBe(1);
    }
    // valid fields survive next to broken ones
    expect(parseCatalogParams('?category=games&sort=oops&page=x')).toEqual({ ...DEFAULT_PARAMS, category: 'games' });
  });

  it('reads valid values and takes the first one when a key is repeated', () => {
    expect(parseCatalogParams('?category=books&stock=1&sort=price-desc&page=2')).toEqual({
      category: 'books',
      inStock: true,
      sort: 'price-desc',
      page: 2,
    });
    expect(parseCatalogParams('?page=3&page=5').page).toBe(3);
  });

  it('leaves defaults out, writes keys in a fixed order and keeps foreign params', () => {
    expect(serializeCatalogParams(DEFAULT_PARAMS)).toBe('');
    expect(serializeCatalogParams({ ...DEFAULT_PARAMS, page: 2 }, '?page=7')).toBe('?page=2');

    const params = { category: 'games', inStock: true, sort: 'price-asc', page: 3 } as const;
    expect(serializeCatalogParams(params)).toBe('?category=games&stock=1&sort=price-asc&page=3');
    expect(parseCatalogParams(serializeCatalogParams(params))).toEqual(params);

    expect(serializeCatalogParams(DEFAULT_PARAMS, '?utm_source=mail&page=4&sort=zzz')).toBe('?utm_source=mail');
  });
});

describe('selectCatalog', () => {
  it('filters, sorts with a name tie-break and does not mutate the source', () => {
    const source = [...PRODUCTS];
    const games = selectCatalog(source, { ...DEFAULT_PARAMS, category: 'games', sort: 'price-asc' }, 5);
    expect(games.items.map((product) => product.name)).toEqual(['Celeste', 'Hades', 'Outer Wilds', 'Tetris Effect']);
    expect(source).toEqual(PRODUCTS);

    const books = selectCatalog(source, { ...DEFAULT_PARAMS, category: 'books', inStock: true, sort: 'price-desc' }, 5);
    expect(books.items.map((product) => product.name)).toEqual(['The Pragmatic Programmer', 'Clean Code', 'Dune']);
  });

  it('clamps the page to the last one and reports one page for an empty result', () => {
    const last = selectCatalog(PRODUCTS, { ...DEFAULT_PARAMS, page: 99 }, 5);
    expect(last).toMatchObject({ page: 3, totalPages: 3, total: 13 });
    expect(last.items.map((product) => product.name)).toEqual(['Solaris', 'Tetris Effect', 'The Pragmatic Programmer']);

    const empty: Product[] = [];
    expect(selectCatalog(empty, { ...DEFAULT_PARAMS, page: 4 }, 5)).toEqual({ items: [], total: 0, page: 1, totalPages: 1 });
  });
});

describe('location store', () => {
  it('re-renders on navigate() and on popstate, pushes or replaces, skips no-op writes and keeps the hash', () => {
    openAt('/catalog#top');
    const { result, unmount } = renderHook(() => useLocationSearch());
    expect(result.current).toBe('');

    const length = window.history.length;
    act(() => {
      navigate('?page=2');
    });
    expect(result.current).toBe('?page=2');
    expect(window.history.length).toBe(length + 1);
    expect(window.location.hash).toBe('#top');
    expect(window.location.pathname).toBe('/catalog');

    act(() => {
      navigate('page=3', { replace: true });
    });
    expect(result.current).toBe('?page=3');
    expect(window.history.length).toBe(length + 1);

    let changed = true;
    act(() => {
      changed = navigate('?page=3');
    });
    expect(changed).toBe(false);
    expect(window.history.length).toBe(length + 1);

    popTo('/catalog?sort=price-asc');
    expect(result.current).toBe('?sort=price-asc');

    const removeSpy = vi.spyOn(window, 'removeEventListener');
    unmount();
    expect(removeSpy).toHaveBeenCalledWith('popstate', expect.any(Function));
    removeSpy.mockRestore();
  });
});

describe('Catalog UI', () => {
  it('renders the state written in the URL on load', () => {
    openAt('/?category=books&sort=price-desc');
    render(<App />);

    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('books');
    expect(screen.getByRole('combobox', { name: 'Sort' })).toHaveValue('price-desc');
    expect(productNames()).toEqual(['Refactoring', 'The Pragmatic Programmer', 'Clean Code', 'Dune', 'Solaris']);
    expect(screen.getByTestId('page')).toHaveTextContent('Page 1 of 1');
  });

  it('pushes one history entry per filter change, resets the page and keeps defaults out of the URL', () => {
    openAt('/?page=2');
    render(<App />);
    const length = window.history.length;

    fireEvent.change(screen.getByRole('combobox', { name: 'Category' }), { target: { value: 'games' } });
    expect(window.location.search).toBe('?category=games');
    expect(window.history.length).toBe(length + 1);
    expect(screen.getByTestId('page')).toHaveTextContent('Page 1 of 1');

    fireEvent.click(screen.getByRole('checkbox', { name: 'In stock only' }));
    expect(window.location.search).toBe('?category=games&stock=1');
    fireEvent.click(screen.getByRole('checkbox', { name: 'In stock only' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Category' }), { target: { value: 'all' } });
    expect(window.location.search).toBe('');
    expect(window.history.length).toBe(length + 4);
  });

  it('Back restores the previous page and filters from the URL', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(window.location.search).toBe('?page=2');
    expect(productNames()).toEqual(['Kind of Blue', 'OK Computer', 'Outer Wilds', 'Refactoring', 'Rumours']);

    fireEvent.change(screen.getByRole('combobox', { name: 'Sort' }), { target: { value: 'price-asc' } });
    expect(window.location.search).toBe('?sort=price-asc');

    popTo('/?page=2');
    expect(screen.getByRole('combobox', { name: 'Sort' })).toHaveValue('name');
    expect(screen.getByTestId('page')).toHaveTextContent('Page 2 of 3');

    popTo('/');
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(productNames()[0]).toBe('Abbey Road');
  });

  it('rewrites a broken link to the canonical form with replaceState and keeps foreign params', () => {
    openAt('/?utm_source=mail&page=abc&sort=zzz&category=games&stock=0');
    const length = window.history.length;
    const pushSpy = vi.spyOn(window.history, 'pushState');
    render(<App />);

    expect(window.location.search).toBe('?utm_source=mail&category=games');
    expect(window.history.length).toBe(length);
    expect(pushSpy).not.toHaveBeenCalled();
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('games');
    pushSpy.mockRestore();
  });

  it('clamps a page past the end and offers a reset when nothing matches', () => {
    openAt('/?page=9&ref=ad');
    render(<App />);
    expect(screen.getByTestId('page')).toHaveTextContent('Page 3 of 3');
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();

    fireEvent.change(screen.getByRole('combobox', { name: 'Category' }), { target: { value: 'music' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'In stock only' }));
    expect(screen.getByText(/Nothing found/)).toBeInTheDocument();
    expect(screen.getByTestId('total')).toHaveTextContent('Found: 0');

    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(window.location.search).toBe('?ref=ad');
    expect(screen.getByTestId('total')).toHaveTextContent('Found: 13');
  });
});

describe('useCatalogParams', () => {
  it('does not add a history entry when nothing changes', () => {
    openAt('/?sort=price-asc');
    const { result } = renderHook(() => useCatalogParams());
    const length = window.history.length;

    act(() => result.current[1]({ sort: 'price-asc' }));
    act(() => result.current[1]({ page: 1 }));
    expect(window.history.length).toBe(length);
    expect(window.location.search).toBe('?sort=price-asc');

    act(() => result.current[1]({ page: 2 }, { replace: true }));
    expect(window.location.search).toBe('?sort=price-asc&page=2');
    expect(window.history.length).toBe(length);
  });

  it('applies two updates from one handler and keeps update and params stable between renders', () => {
    const { result, rerender } = renderHook(() => useCatalogParams());
    const [firstParams, firstUpdate] = result.current;
    rerender();
    expect(result.current[1]).toBe(firstUpdate);
    expect(result.current[0]).toBe(firstParams);

    act(() => {
      result.current[1]({ category: 'books' });
      result.current[1]({ sort: 'price-desc' });
    });
    expect(result.current[0]).toEqual({ category: 'books', inStock: false, sort: 'price-desc', page: 1 });
    expect(window.location.search).toBe('?category=books&sort=price-desc');

    // an explicit page next to a filter change wins over the reset
    act(() => result.current[1]({ category: 'games', page: 2 }));
    expect(window.location.search).toBe('?category=games&sort=price-desc&page=2');
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('reads the URL through useSyncExternalStore and keeps no copy of it in React state', () => {
    expect(read('src/url/location-store.ts')).toMatch(/useSyncExternalStore\(/);
    const hook = read('src/url/use-catalog-params.ts');
    expect(hook).toMatch(/useLocationSearch\(/);
    expect(hook).not.toMatch(/useState|useReducer/);
  });
});
