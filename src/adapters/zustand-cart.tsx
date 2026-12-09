// TODO: finish the Zustand adapter.
// - Implement setQty, remove, applyPromo, removePromo and clear next to `add` (rules: src/cart/contract.tsx and the task).
//   A call that changes nothing must return the same state object, so nobody is notified.
// - The hooks below work, but subscribe too widely. Narrow every one of them:
//   a quantity change must not re-render other rows or the id list, a promo error must not re-render the summary,
//   useCartActions() must not re-render on any change. Selectors that build objects or arrays need useShallow.
import { createContext, useContext, useState, type ReactElement } from 'react';
import { createStore, useStore, type StoreApi } from 'zustand';

import type { CartAdapter, CartProviderProps } from '../cart/contract';
import { MAX_QTY, summarize, type CartActions, type CartLine } from '../cart/model';

interface CartState {
  lines: CartLine[];
  promoCode: string | null;
  promoError: string | null;
  actions: CartActions;
}

// createStore, not create: a store per provider instead of a module-level singleton.
function createCartStore(initialLines: readonly CartLine[]): StoreApi<CartState> {
  return createStore<CartState>()((set) => ({
    lines: [...initialLines],
    promoCode: null,
    promoError: null,
    actions: {
      add: (product) =>
        set((state) => {
          const line = state.lines.find((item) => item.id === product.id);
          if (!line) return { lines: [...state.lines, { ...product, qty: 1 }] };
          // The same state object back: Zustand compares with Object.is and notifies nobody.
          if (line.qty >= MAX_QTY) return state;
          return { lines: state.lines.map((item) => (item === line ? { ...item, qty: item.qty + 1 } : item)) };
        }),
      setQty: () => {
        // TODO
      },
      remove: () => {
        // TODO
      },
      applyPromo: () => {
        // TODO
      },
      removePromo: () => {
        // TODO
      },
      clear: () => {
        // TODO
      },
    },
  }));
}

const CartStoreContext = createContext<StoreApi<CartState> | null>(null);

function ZustandCartProvider({ children, initialLines = [] }: CartProviderProps): ReactElement {
  const [store] = useState(() => createCartStore(initialLines));
  return <CartStoreContext.Provider value={store}>{children}</CartStoreContext.Provider>;
}

function useCartStore<T>(selector: (state: CartState) => T): T {
  const store = useContext(CartStoreContext);
  if (!store) throw new Error('ZustandCartProvider is missing');
  return useStore(store, selector);
}

export const zustandCart: CartAdapter = {
  name: 'Zustand',
  CartProvider: ZustandCartProvider,
  useCartIds: () => useCartStore((state) => state.lines).map((line) => line.id),
  useCartLine: (id) => useCartStore((state) => state.lines).find((line) => line.id === id),
  useCartSummary: () => {
    const state = useCartStore((value) => value);
    return summarize(state.lines, state.promoCode);
  },
  usePromo: () => {
    const state = useCartStore((value) => value);
    return { code: state.promoCode, error: state.promoError };
  },
  useCartActions: () => useCartStore((state) => state).actions,
};
