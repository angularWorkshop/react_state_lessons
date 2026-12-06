// TODO: finish the Jotai adapter.
// - Write the remaining write-only atoms next to `addAtom`. Setting an atom to the value it already has
//   notifies nobody, so a call that changes nothing should simply not call set().
// - Add derived atoms for the ids, the summary and the promo. A derived atom that builds a new array
//   notifies on every change of its source: look at selectAtom from jotai/utils.
// - useCartLine(id) must not re-render a row when another line changes;
//   useCartActions() must return the same object on every render of a component.
import { atom, createStore, Provider, useAtomValue, useSetAtom } from 'jotai';
import { useState, type ReactElement } from 'react';

import type { CartAdapter, CartProviderProps } from '../cart/contract';
import { MAX_QTY, summarize, type CartLine, type Product } from '../cart/model';

const linesAtom = atom<CartLine[]>([]);
const promoCodeAtom = atom<string | null>(null);
const promoErrorAtom = atom<string | null>(null);

const addAtom = atom(null, (get, set, product: Product) => {
  const lines = get(linesAtom);
  const line = lines.find((item) => item.id === product.id);
  if (!line) set(linesAtom, [...lines, { ...product, qty: 1 }]);
  else if (line.qty < MAX_QTY) set(linesAtom, lines.map((item) => (item === line ? { ...item, qty: item.qty + 1 } : item)));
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
  useCartIds: () => useAtomValue(linesAtom).map((line) => line.id),
  useCartLine: (id) => useAtomValue(linesAtom).find((line) => line.id === id),
  useCartSummary: () => summarize(useAtomValue(linesAtom), useAtomValue(promoCodeAtom)),
  usePromo: () => ({ code: useAtomValue(promoCodeAtom), error: useAtomValue(promoErrorAtom) }),
  useCartActions: () => ({
    add: useSetAtom(addAtom),
    setQty: () => {},
    remove: () => {},
    applyPromo: () => {},
    removePromo: () => {},
    clear: () => {},
  }),
};
