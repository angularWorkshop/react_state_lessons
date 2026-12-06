import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen, within } from '@testing-library/react';

import { App } from '../../src/App';
import { appReset } from '../../src/app/actions';
import { makeStore } from '../../src/app/store';
import { categoryAdded, categoryRemoved, DEFAULT_CATEGORIES } from '../../src/features/categories/categories-slice';
import { selectVisibleExpenses, selectVisibleTotal } from '../../src/features/expenses/expenses-selectors';
import { expenseAdded, expenseRemoved, expensesSlice } from '../../src/features/expenses/expenses-slice';
import { categoryFilterChanged } from '../../src/features/filters/filters-slice';

type Store = ReturnType<typeof makeStore>;

const titles = (store: Store) => store.getState().expenses.items.map((item) => item.title);

function seeded(): Store {
  const store = makeStore();
  store.dispatch(expenseAdded({ title: 'Lunch', amount: 12, categoryId: 'food' }));
  store.dispatch(expenseAdded({ title: 'Bus', amount: 2.5, categoryId: 'transport' }));
  store.dispatch(expenseAdded({ title: 'Coffee', amount: 3, categoryId: 'food' }));
  return store;
}

afterEach(() => {
  vi.useRealTimers();
});

describe('T14.2 — prepare', () => {
  it('builds the payload in the action creator: id, trimmed title and an ISO date string', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-01T10:00:00Z'));

    const action = expenseAdded({ title: '  Lunch  ', amount: 12, categoryId: 'food' });

    expect(action.payload).toMatchObject({ title: 'Lunch', amount: 12, categoryId: 'food' });
    expect(action.payload.createdAt).toBe('2026-03-01T10:00:00.000Z');
    expect(typeof action.payload.id).toBe('string');
    expect(expenseAdded({ title: 'Lunch', amount: 12, categoryId: 'food' }).payload.id).not.toBe(action.payload.id);
  });

  it('keeps the reducer pure: the same action always gives the same state', () => {
    const action = expenseAdded({ title: 'Taxi', amount: 20, categoryId: 'transport' });

    const first = expensesSlice.reducer(undefined, action);
    const second = expensesSlice.reducer(undefined, action);

    expect(first).toEqual(second);
    expect(first.items[0]!.id).toBe(action.payload.id);
  });

  it('ignores a blank title and amounts that are not positive numbers', () => {
    const store = makeStore();
    store.dispatch(expenseAdded({ title: '   ', amount: 5, categoryId: null }));
    store.dispatch(expenseAdded({ title: 'Free', amount: 0, categoryId: null }));
    store.dispatch(expenseAdded({ title: 'Broken', amount: Number('abc'), categoryId: null }));
    store.dispatch(expenseAdded({ title: 'Refund', amount: -4, categoryId: null }));

    expect(store.getState().expenses.items).toEqual([]);
  });

  it('categoryAdded trims the name and skips blank and duplicate names (case-insensitive)', () => {
    const store = makeStore();
    store.dispatch(categoryAdded('  Fun '));
    store.dispatch(categoryAdded('fun'));
    store.dispatch(categoryAdded('FOOD'));
    store.dispatch(categoryAdded('  '));

    expect(store.getState().categories.items.map((item) => item.name)).toEqual(['Food', 'Transport', 'Fun']);
  });
});

describe('T14.2 — extraReducers', () => {
  it('categoryRemoved makes the expenses of that category uncategorized and leaves the others alone', () => {
    const store = seeded();

    store.dispatch(categoryRemoved('food'));

    const state = store.getState();
    expect(state.categories.items.map((item) => item.id)).toEqual(['transport']);
    expect(state.expenses.items.map((item) => [item.title, item.categoryId])).toEqual([
      ['Lunch', null],
      ['Bus', 'transport'],
      ['Coffee', null],
    ]);
  });

  it('categoryRemoved resets the filter only when it pointed to the removed category', () => {
    const store = seeded();
    store.dispatch(categoryFilterChanged('transport'));
    store.dispatch(categoryRemoved('food'));
    expect(store.getState().filters.category).toBe('transport');

    store.dispatch(categoryRemoved('transport'));
    expect(store.getState().filters.category).toBe('all');
  });

  it('categoryRemoved with an unknown id does not create a new state in any slice', () => {
    const store = seeded();
    const before = store.getState();

    store.dispatch(categoryRemoved('missing'));

    expect(store.getState()).toBe(before);
  });

  it('one appReset resets all three slices', () => {
    const store = seeded();
    store.dispatch(categoryAdded('Fun'));
    store.dispatch(categoryFilterChanged('food'));

    store.dispatch(appReset());

    expect(store.getState()).toEqual(makeStore().getState());
    expect(store.getState().categories.items).toEqual(DEFAULT_CATEGORIES);
    expect(store.getState().filters.category).toBe('all');
  });

  it('the store keeps working after a reset', () => {
    const store = seeded();
    store.dispatch(appReset());
    store.dispatch(expenseAdded({ title: 'After reset', amount: 1, categoryId: null }));
    store.dispatch(expenseRemoved('missing'));

    expect(titles(store)).toEqual(['After reset']);
  });

  it('selectors see uncategorized expenses after a category is removed', () => {
    const store = seeded();
    store.dispatch(categoryRemoved('food'));
    store.dispatch(categoryFilterChanged('uncategorized'));

    expect(selectVisibleExpenses(store.getState()).map((item) => item.title)).toEqual(['Lunch', 'Coffee']);
    expect(selectVisibleTotal(store.getState())).toBe(15);
  });
});

describe('T14.2 — UI', () => {
  function addExpense(title: string, amount: string, category: string): void {
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), { target: { value: title } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Amount' }), { target: { value: amount } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Category' }), { target: { value: category } });
    fireEvent.click(screen.getByRole('button', { name: 'Add expense' }));
  }

  it('deleting a category in the UI moves its expenses to Uncategorized and resets the filter', () => {
    render(<App />);
    addExpense('Lunch', '12', 'food');
    addExpense('Bus', '2.5', 'transport');
    fireEvent.change(screen.getByRole('combobox', { name: 'Show' }), { target: { value: 'food' } });
    expect(screen.getByText('Total: 12.00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Food' }));

    expect(screen.getByRole('combobox', { name: 'Show' })).toHaveValue('all');
    const lunch = within(screen.getByRole('list', { name: 'Expenses' })).getByText('Lunch').closest('li')!;
    expect(within(lunch).getByText('Uncategorized')).toBeInTheDocument();
    expect(screen.getByText('Total: 14.50')).toBeInTheDocument();
  });

  it('Reset everything clears expenses and brings the default categories back', () => {
    render(<App />);
    addExpense('Lunch', '12', 'food');
    fireEvent.click(screen.getByRole('button', { name: 'Delete Transport' }));

    fireEvent.click(screen.getByRole('button', { name: 'Reset everything' }));

    expect(within(screen.getByRole('list', { name: 'Expenses' })).queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Delete Transport' })).toBeInTheDocument();
    expect(screen.getByText('Total: 0.00')).toBeInTheDocument();
  });
});

describe('T14.2 — source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('slices react to foreign actions through builder.addCase', () => {
    const expenses = read('src/features/expenses/expenses-slice.ts');
    const filters = read('src/features/filters/filters-slice.ts');
    const categories = read('src/features/categories/categories-slice.ts');

    expect(expenses).toMatch(/addCase\(\s*categoryRemoved/);
    expect(filters).toMatch(/addCase\(\s*categoryRemoved/);
    for (const source of [expenses, filters, categories]) {
      expect(source).toMatch(/addCase\(\s*appReset/);
    }
  });
});
