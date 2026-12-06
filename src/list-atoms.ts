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

// TODO: without a key extractor item atoms are bound to positions, not to items.
export const itemAtomsAtom = splitAtom(itemsAtom);

export const statsAtom = atom((get) => {
  const items = get(itemsAtom);
  return {
    total: items.length,
    done: items.filter((item) => item.done).length,
    qty: items.reduce((sum, item) => sum + item.qty, 0),
  };
});

// TODO: read the item with this id (undefined if there is none); write merges the patch into it
// and does nothing for an unknown id or a patch that changes nothing.
export const itemFamily = createFamily((id: string) =>
  atom(
    (_get): Item | undefined => undefined,
    (_get, _set, _patch: ItemPatch) => {
      void id;
    },
  ),
);

// TODO: trimmed title, ignore empty ones, id `item-<n>` from nextIdAtom, qty 1, not done.
// Append through the split atom: { type: 'insert', value }.
export const addItemAtom = atom(null, (_get, _set, _title: string) => {
  void nextIdAtom;
});

// TODO: { type: 'remove', atom } on the split atom, forget the family entry,
// clear the selection if it points to the removed item.
export const removeItemAtom = atom(null, (_get, _set, _itemAtom: PrimitiveAtom<Item>) => {});

// TODO: { type: 'move', atom, before } on the split atom; -1 is up, 1 is down.
// A move past the first or the last position does nothing (no new array).
export const moveItemAtom = atom(null, (_get, _set, _itemAtom: PrimitiveAtom<Item>, _direction: -1 | 1) => {});
