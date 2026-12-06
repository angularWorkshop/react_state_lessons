import { createContext, useContext, useState, type ReactElement } from 'react';
import { createStore, useStore, type StoreApi } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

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
} from '../cart/model';

interface CartState {
  lines: CartLine[];
  promoCode: string | null;
  promoError: string | null;
  // Actions live in the state and never change: selecting them gives one stable object.
  actions: CartActions;
}

// createStore, not create: a store per provider instead of a module-level singleton.
function createCartStore(initialLines: readonly CartLine[]): StoreApi<CartState> {
  return createStore<CartState>()((set, get) => ({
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

      setQty: (id, qty) =>
        set((state) => {
          const line = state.lines.find((item) => item.id === id);
          const next = clampQty(qty);
          if (!line || next === null || next === line.qty) return state;
          if (next === 0) return { lines: state.lines.filter((item) => item !== line) };
          return { lines: state.lines.map((item) => (item === line ? { ...item, qty: next } : item)) };
        }),

      remove: (id) =>
        set((state) =>
          state.lines.some((item) => item.id === id) ? { lines: state.lines.filter((item) => item.id !== id) } : state,
        ),

      applyPromo: (input) => {
        const code = normalizePromoCode(input);
        const error = promoError(code, subtotalOf(get().lines));
        // A rejected code keeps the one that is already applied.
        set(error ? { promoError: error } : { promoCode: code, promoError: null });
      },

      removePromo: () =>
        set((state) =>
          state.promoCode === null && state.promoError === null ? state : { promoCode: null, promoError: null },
        ),

      clear: () => set({ lines: [], promoCode: null, promoError: null }),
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
  // A new array of the same ids: useShallow gives back the previous one.
  useCartIds: () => useCartStore(useShallow((state) => state.lines.map((line) => line.id))),
  // Untouched lines keep their objects, so this is stable without help.
  useCartLine: (id) => useCartStore((state) => state.lines.find((line) => line.id === id)),
  useCartSummary: () => useCartStore(useShallow((state) => summarize(state.lines, state.promoCode))),
  usePromo: () => useCartStore(useShallow((state) => ({ code: state.promoCode, error: state.promoError }))),
  useCartActions: () => useCartStore((state) => state.actions),
};
