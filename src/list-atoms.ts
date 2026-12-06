import { atom, type PrimitiveAtom } from 'jotai';
import { splitAtom } from 'jotai/utils';

import { createFamily } from './item-family';

export type Item = { id: string; title: string; qty: number; done: boolean };
export type ItemPatch = Partial<Omit<Item, 'id'>>;

export const INITIAL_ITEMS: Item[] = [
  { id: 'milk', title: 'Milk', qty: 1, done: false },
  { id: 'bread', title: 'Bread', qty: 2, done: false },
  { id: 'eggs', title: 'Eggs', qty: 12, done: false },
];

export const itemsAtom = atom<Item[]>(INITIAL_ITEMS);
const nextIdAtom = atom(1);
export const selectedIdAtom = atom<string | null>(null);

// splitAtom caches its result by (array atom, key extractor): the extractor must be one stable function.
// With a key, an item keeps its atom when other items are removed or moved.
const getId = (item: Item) => item.id;
export const itemAtomsAtom = splitAtom(itemsAtom, getId);

export const statsAtom = atom((get) => {
  const items = get(itemsAtom);
  return {
    total: items.length,
    done: items.filter((item) => item.done).length,
    qty: items.reduce((sum, item) => sum + item.qty, 0),
  };
});

// An atom per id for code that knows only the id (the details panel, a URL, a websocket message).
export const itemFamily = createFamily((id: string) =>
  atom(
    (get) => get(itemsAtom).find((item) => item.id === id),
    (get, set, patch: ItemPatch) => {
      const items = get(itemsAtom);
      const index = items.findIndex((item) => item.id === id);
      if (index < 0) return;
      const current = items[index]!;
      const next = { ...current, ...patch };
      if ((Object.keys(patch) as Array<keyof ItemPatch>).every((key) => Object.is(current[key], next[key]))) return;
      set(itemsAtom, items.map((item, i) => (i === index ? next : item)));
    },
  ),
);

export const addItemAtom = atom(null, (get, set, title: string) => {
  const trimmed = title.trim();
  if (!trimmed) return;
  const id = `item-${get(nextIdAtom)}`;
  set(nextIdAtom, (n) => n + 1);
  set(itemAtomsAtom, { type: 'insert', value: { id, title: trimmed, qty: 1, done: false } });
});

export const removeItemAtom = atom(null, (get, set, itemAtom: PrimitiveAtom<Item>) => {
  const { id } = get(itemAtom);
  set(itemAtomsAtom, { type: 'remove', atom: itemAtom });
  itemFamily.remove(id);
  if (get(selectedIdAtom) === id) set(selectedIdAtom, null);
});

export const moveItemAtom = atom(null, (get, set, itemAtom: PrimitiveAtom<Item>, direction: -1 | 1) => {
  const atoms = get(itemAtomsAtom);
  const index = atoms.indexOf(itemAtom);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= atoms.length) return;
  if (direction === -1) {
    set(itemAtomsAtom, { type: 'move', atom: itemAtom, before: atoms[target] });
  } else {
    set(itemAtomsAtom, { type: 'move', atom: atoms[target]!, before: itemAtom });
  }
});
