import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen, within } from '@testing-library/react';

import { App } from '../../src/App';
import { filterProducts, sortProducts } from '../../src/filter-products';
import { PRODUCTS } from '../../src/products';

function names(list: { name: string }[]): string[] {
  return list.map((item) => item.name);
}

function search(value: string): void {
  fireEvent.change(screen.getByRole('textbox', { name: 'Search products' }), { target: { value } });
}

function visibleNames(): string[] {
  return within(screen.getByRole('list', { name: 'Products' }))
    .getAllByRole('button')
    .map((button) => button.textContent ?? '');
}

function details(): HTMLElement {
  return screen.getByRole('region', { name: 'Details' });
}

describe('Derived state — filterProducts', () => {
  it('filters by name, case-insensitive and trimmed', () => {
    expect(names(filterProducts(PRODUCTS, '  react ', false))).toEqual([
      'React Handbook',
      'React Patterns',
      'Testing React Apps',
    ]);
  });

  it('keeps only products in stock when the flag is on', () => {
    expect(names(filterProducts(PRODUCTS, '', true))).toEqual([
      'React Handbook',
      'Vite Cookbook',
      'Testing React Apps',
    ]);
  });

  it('combines both filters and does not mutate the input', () => {
    const copy = [...PRODUCTS];
    expect(names(filterProducts(PRODUCTS, 'react', true))).toEqual(['React Handbook', 'Testing React Apps']);
    expect(PRODUCTS).toEqual(copy);
  });
});

describe('Derived state — sortProducts', () => {
  it('sorts by price and by name', () => {
    expect(names(sortProducts(PRODUCTS, 'price'))).toEqual([
      'Vite Cookbook',
      'React Handbook',
      'React Patterns',
      'Testing React Apps',
      'TypeScript Deep Dive',
    ]);
    expect(names(sortProducts(PRODUCTS, 'name'))).toEqual([
      'React Handbook',
      'React Patterns',
      'Testing React Apps',
      'TypeScript Deep Dive',
      'Vite Cookbook',
    ]);
  });

  it('keeps the input order untouched and featured keeps the original order', () => {
    const order = names(PRODUCTS);

    sortProducts(PRODUCTS, 'price');
    sortProducts(PRODUCTS, 'name');

    expect(names(PRODUCTS)).toEqual(order);
    expect(names(sortProducts(PRODUCTS, 'featured'))).toEqual(order);
  });
});

describe('Derived state — UI', () => {
  it('shows the counter for the search query', () => {
    render(<App />);

    search('vite');

    expect(screen.getByText('Showing 1 of 5')).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Products' })).getAllByRole('listitem')).toHaveLength(1);
  });

  it('reacts to the checkbox together with the query', () => {
    render(<App />);

    search('react');
    fireEvent.click(screen.getByRole('checkbox', { name: 'In stock only' }));

    expect(screen.getByText('Showing 2 of 5')).toBeInTheDocument();
    expect(screen.queryByText('React Patterns')).not.toBeInTheDocument();
  });

  it('shows an empty message when nothing matches', () => {
    render(<App />);

    search('angular');

    expect(screen.getByText('No products found')).toBeInTheDocument();
    expect(screen.getByText('Showing 0 of 5')).toBeInTheDocument();
  });

  it('resets both filters', () => {
    render(<App />);

    search('vite');
    fireEvent.click(screen.getByRole('checkbox', { name: 'In stock only' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));

    expect(screen.getByRole('textbox', { name: 'Search products' })).toHaveValue('');
    expect(screen.getByRole('checkbox', { name: 'In stock only' })).not.toBeChecked();
    expect(screen.getByText('Showing 5 of 5')).toBeInTheDocument();
  });

  it('sorts the filtered list with the Sort by select', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('checkbox', { name: 'In stock only' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Sort by' }), { target: { value: 'price' } });

    expect(visibleNames()).toEqual(['Vite Cookbook', 'React Handbook', 'Testing React Apps']);
  });

  it('shows details of the clicked product', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Testing React Apps' }));

    expect(within(details()).getByText('Selected: Testing React Apps, $35')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Testing React Apps' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('hides the selection while it is filtered out and brings it back after reset', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'React Patterns' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'In stock only' }));
    expect(within(details()).getByText('Nothing selected')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(within(details()).getByText('Selected: React Patterns, $30')).toBeInTheDocument();
  });
});

describe('Derived state — source checks', () => {
  const appSource = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');

  it('does not sync derived data through useEffect', () => {
    expect(appSource).not.toMatch(/useEffect/);
  });

  it('keeps exactly four pieces of state', () => {
    expect(appSource.match(/useState[<(]/g) ?? []).toHaveLength(4);
  });
});
