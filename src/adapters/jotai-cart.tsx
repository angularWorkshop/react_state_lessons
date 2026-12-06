import { atom, createStore, Provider, useAtomValue, useSetAtom } from 'jotai';
import { selectAtom } from 'jotai/utils';
import { useMemo, useState, type ReactElement } from 'react';

import type { CartAdapter, CartProviderProps } from '../cart/contract';
import {
  clampQty,
  MAX_QTY,
  normalizePromoCode,
  promoError,
  subtotalOf,
  summarize,
  type CartActions,
  type CartLine,
  type Product,
} from '../cart/model';

// Atoms are only descriptions. The values live in the store of the nearest <Provider>.
const linesAtom = atom<CartLine[]>([]);
const promoCodeAtom = atom<string | null>(null);
const promoErrorAtom = atom<string | null>(null);

const sameIds = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, index) => id === b[index]);

// A derived atom that builds a new array would notify on every quantity change.
// selectAtom keeps the previous array while the ids are the same.
const idsAtom = selectAtom(linesAtom, (lines) => lines.map((line) => line.id), sameIds);
// Depends on lines and the code only: a new promo error does not recompute it.
const summaryAtom = atom((get) => summarize(get(linesAtom), get(promoCodeAtom)));
const promoAtom = atom((get) => ({ code: get(promoCodeAtom), error: get(promoErrorAtom) }));

// Write-only atoms. Setting an atom to the value it already has (Object.is) notifies nobody.
const addAtom = atom(null, (get, set, product: Product) => {
  const lines = get(linesAtom);
  const line = lines.find((item) => item.id === product.id);
  if (!line) set(linesAtom, [...lines, { ...product, qty: 1 }]);
  else if (line.qty < MAX_QTY)
    set(
      linesAtom,
      lines.map((item) => (item === line ? { ...item, qty: item.qty + 1 } : item)),
    );
});

const setQtyAtom = atom(null, (get, set, id: string, qty: number) => {
  const lines = get(linesAtom);
  const line = lines.find((item) => item.id === id);
  const next = clampQty(qty);
  if (!line || next === null || next === line.qty) return;
  set(
    linesAtom,
    next === 0
      ? lines.filter((item) => item !== line)
      : lines.map((item) => (item === line ? { ...item, qty: next } : item)),
  );
});

const removeAtom = atom(null, (get, set, id: string) => {
  const lines = get(linesAtom);
  if (lines.some((line) => line.id === id)) set(linesAtom, lines.filter((line) => line.id !== id));
});

const applyPromoAtom = atom(null, (get, set, input: string) => {
  const code = normalizePromoCode(input);
  const error = promoError(code, subtotalOf(get(linesAtom)));
  if (error) {
    set(promoErrorAtom, error);
  } else {
    set(promoCodeAtom, code);
    set(promoErrorAtom, null);
  }
});

const removePromoAtom = atom(null, (_get, set) => {
  set(promoCodeAtom, null);
  set(promoErrorAtom, null);
});

const clearAtom = atom(null, (_get, set) => {
  set(linesAtom, []);
  set(promoCodeAtom, null);
  set(promoErrorAtom, null);
});

function JotaiCartProvider({ children, initialLines = [] }: CartProviderProps): ReactElement {
  // A store per provider; without it every cart on the page would share the default store.
  const [store] = useState(() => {
    const cartStore = createStore();
    cartStore.set(linesAtom, [...initialLines]);
    return cartStore;
  });
  return <Provider store={store}>{children}</Provider>;
}

export const jotaiCart: CartAdapter = {
  name: 'Jotai',
  CartProvider: JotaiCartProvider,
  useCartIds: () => useAtomValue(idsAtom),
  useCartLine: (id) => {
    // One small derived atom per row. It returns the same line object while that line
    // does not change, and Jotai skips the render when the value is the same.
    const lineAtom = useMemo(() => atom((get) => get(linesAtom).find((line) => line.id === id)), [id]);
    return useAtomValue(lineAtom);
  },
  useCartSummary: () => useAtomValue(summaryAtom),
  usePromo: () => useAtomValue(promoAtom),
  useCartActions: () => {
    const add = useSetAtom(addAtom);
    const setQty = useSetAtom(setQtyAtom);
    const remove = useSetAtom(removeAtom);
    const applyPromo = useSetAtom(applyPromoAtom);
    const removePromo = useSetAtom(removePromoAtom);
    const clear = useSetAtom(clearAtom);
    return useMemo<CartActions>(
      () => ({ add, setQty, remove, applyPromo, removePromo, clear }),
      [add, setQty, remove, applyPromo, removePromo, clear],
    );
  },
};
