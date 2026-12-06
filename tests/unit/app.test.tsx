import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { createStore, type PrimitiveAtom } from 'jotai';

import { App } from '../../src/App';
import { createFamily } from '../../src/item-family';
import {
  addItemAtom,
  INITIAL_ITEMS,
  itemAtomsAtom,
  itemFamily,
  itemsAtom,
  moveItemAtom,
  removeItemAtom,
  selectedIdAtom,
  statsAtom,
  type Item,
} from '../../src/list-atoms';
import { renderCounts } from '../../src/render-counts';

beforeEach(() => {
  renderCounts.clear();
});

const titles = (store: ReturnType<typeof createStore>) => store.get(itemsAtom).map((item) => item.title);
const atomOf = (store: ReturnType<typeof createStore>, id: string) =>
  store.get(itemAtomsAtom).find((itemAtom) => store.get(itemAtom).id === id) as PrimitiveAtom<Item>;

const rowTitles = () =>
  within(screen.getByRole('list', { name: 'Items' }))
    .getAllByRole('checkbox')
    .map((box) => box.closest('label')!.textContent!.trim());
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const counts = () => new Map(renderCounts);

describe('splitAtom', () => {
  it('gives one atom per item and keeps the atoms when items change or move', () => {
    const store = createStore();
    const atoms = store.get(itemAtomsAtom);
    expect(atoms).toHaveLength(3);
    expect(atoms.map((itemAtom) => store.get(itemAtom).id)).toEqual(['milk', 'bread', 'eggs']);

    store.set(atoms[1]!, (item) => ({ ...item, done: true }));
    expect(store.get(itemAtomsAtom)).toBe(atoms);

    store.set(moveItemAtom, atoms[2]!, -1);
    const moved = store.get(itemAtomsAtom);
    expect(moved).toEqual([atoms[0], atoms[2], atoms[1]]);
  });

  it('writing an item atom replaces only that item', () => {
    const store = createStore();
    store.set(atomOf(store, 'bread'), (item) => ({ ...item, qty: 5 }));
    const items = store.get(itemsAtom);
    expect(items[1]).toEqual({ id: 'bread', title: 'Bread', qty: 5, done: false });
    expect(items[0]).toBe(INITIAL_ITEMS[0]);
    expect(items[2]).toBe(INITIAL_ITEMS[2]);
  });

  it('moveItemAtom moves up and down and ignores moves past the edges', () => {
    const store = createStore();
    store.set(moveItemAtom, atomOf(store, 'milk'), 1);
    expect(titles(store)).toEqual(['Bread', 'Milk', 'Eggs']);
    store.set(moveItemAtom, atomOf(store, 'eggs'), -1);
    expect(titles(store)).toEqual(['Bread', 'Eggs', 'Milk']);

    const listener = vi.fn();
    const unsubscribe = store.sub(itemsAtom, listener);
    store.set(moveItemAtom, atomOf(store, 'bread'), -1);
    store.set(moveItemAtom, atomOf(store, 'milk'), 1);
    unsubscribe();
    expect(listener).not.toHaveBeenCalled();
  });

  it('addItemAtom trims the title, ignores empty ones and gives unique ids', () => {
    const store = createStore();
    store.set(addItemAtom, '  Apples ');
    store.set(addItemAtom, '   ');
    store.set(addItemAtom, 'Pears');

    const added = store.get(itemsAtom).slice(3);
    expect(added.map((item) => item.title)).toEqual(['Apples', 'Pears']);
    expect(added[0]).toMatchObject({ qty: 1, done: false });
    expect(new Set(store.get(itemsAtom).map((item) => item.id)).size).toBe(5);
  });

  it('statsAtom counts done items and the total quantity', () => {
    const store = createStore();
    store.set(atomOf(store, 'eggs'), (item) => ({ ...item, done: true }));
    expect(store.get(statsAtom)).toEqual({ total: 3, done: 1, qty: 15 });
  });
});

describe('Atom per id', () => {
  it('createFamily returns the same atom for the same param and forgets removed params', () => {
    const create = vi.fn((id: string) => ({ id }));
    const family = createFamily(create);
    const first = family('a');
    expect(family('a')).toBe(first);
    expect(family('b')).not.toBe(first);
    expect(family.size()).toBe(2);

    family.remove('a');
    expect(family.has('a')).toBe(false);
    expect(family('a')).not.toBe(first);
    expect(create).toHaveBeenCalledTimes(3);
  });

  it('itemFamily reads and patches an item by id; unknown ids read undefined and write nothing', () => {
    const store = createStore();
    expect(store.get(itemFamily('bread'))?.title).toBe('Bread');

    store.set(itemFamily('bread'), { qty: 3 });
    expect(store.get(itemsAtom)[1]!.qty).toBe(3);

    const before = store.get(itemsAtom);
    store.set(itemFamily('bread'), { qty: 3 });
    store.set(itemFamily('nope'), { qty: 9 });
    expect(store.get(itemsAtom)).toBe(before);
    expect(store.get(itemFamily('nope'))).toBeUndefined();
    itemFamily.remove('nope');
  });

  it('removeItemAtom removes the item, its family entry and the selection pointing to it', () => {
    const store = createStore();
    store.get(itemFamily('eggs'));
    store.set(selectedIdAtom, 'eggs');

    store.set(removeItemAtom, atomOf(store, 'milk'));
    expect(store.get(selectedIdAtom)).toBe('eggs');

    store.set(removeItemAtom, atomOf(store, 'eggs'));
    expect(titles(store)).toEqual(['Bread']);
    expect(store.get(selectedIdAtom)).toBeNull();
    expect(itemFamily.has('eggs')).toBe(false);
  });
});

describe('UI', () => {
  it('toggles, moves, removes and adds items; edge buttons are disabled', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Move Milk up' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move Eggs down' })).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Bread' }));
    expect(screen.getByText('Done: 1 / 3 · Total qty: 15')).toBeInTheDocument();

    click('Move Eggs up');
    expect(rowTitles()).toEqual(['Milk', 'Eggs', 'Bread']);
    expect(screen.getByRole('button', { name: 'Move Bread down' })).toBeDisabled();

    click('Remove Milk');
    expect(rowTitles()).toEqual(['Eggs', 'Bread']);
    expect(screen.getByRole('checkbox', { name: 'Bread' })).toBeChecked();

    click('Remove Eggs');
    click('Remove Bread');
    expect(screen.getByText('No items')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'New item' }), { target: { value: 'Tea' } });
    click('Add item');
    expect(rowTitles()).toEqual(['Tea']);
  });

  it('toggling one item re-renders only its row', () => {
    render(<App />);
    const before = counts();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Bread' }));

    expect(renderCounts.get('bread')).toBe(before.get('bread')! + 1);
    expect(renderCounts.get('milk')).toBe(before.get('milk'));
    expect(renderCounts.get('eggs')).toBe(before.get('eggs'));
  });

  it('removing or adding an item does not re-render rows that kept their place', () => {
    render(<App />);
    const before = counts();
    click('Remove Bread');
    expect(renderCounts.get('milk')).toBe(before.get('milk'));
    expect(renderCounts.get('eggs')).toBe(before.get('eggs'));

    fireEvent.change(screen.getByRole('textbox', { name: 'New item' }), { target: { value: 'Tea' } });
    click('Add item');
    expect(renderCounts.get('milk')).toBe(before.get('milk'));
  });

  it('the details panel edits an item by id and re-renders only for that item', () => {
    render(<App />);
    expect(screen.getByText('Nothing selected')).toBeInTheDocument();

    click('Edit Eggs');
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantity' }), { target: { value: '6' } });
    const eggsRow = screen.getByRole('checkbox', { name: 'Eggs' }).closest('li')!;
    expect(within(eggsRow).getByText('× 6')).toBeInTheDocument();

    const before = counts();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Milk' }));
    expect(renderCounts.get('details')).toBe(before.get('details'));

    click('Remove Eggs');
    expect(screen.getByText('Nothing selected')).toBeInTheDocument();
    expect(itemFamily.has('eggs')).toBe(false);
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('splits the list with a key extractor, memoizes rows and does not key them by index', () => {
    expect(read('src/list-atoms.ts')).toMatch(/splitAtom\(\s*itemsAtom\s*,\s*\w+\s*\)/);
    const list = read('src/components/item-list.tsx');
    expect(list).toMatch(/memo\(/);
    expect(list).toMatch(/itemAtomsAtom/);
    expect(list).not.toMatch(/key=\{\s*index\s*\}/);
  });
});
