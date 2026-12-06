import { configureStore, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useMemo, useState, type ReactElement } from 'react';
import { Provider, shallowEqual, useDispatch, useSelector } from 'react-redux';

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

interface CartSliceState {
  lines: CartLine[];
  promoCode: string | null;
  promoError: string | null;
}

const initialState: CartSliceState = { lines: [], promoCode: null, promoError: null };

// Immer returns the old state when a reducer writes nothing (or writes the same value),
// so a no-op action re-renders nobody without any extra checks.
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    added(state, action: PayloadAction<Product>) {
      const line = state.lines.find((item) => item.id === action.payload.id);
      if (!line) state.lines.push({ ...action.payload, qty: 1 });
      else if (line.qty < MAX_QTY) line.qty += 1;
    },
    qtySet(state, action: PayloadAction<{ id: string; qty: number }>) {
      const index = state.lines.findIndex((item) => item.id === action.payload.id);
      const next = clampQty(action.payload.qty);
      if (index < 0 || next === null) return;
      if (next === 0) state.lines.splice(index, 1);
      else state.lines[index]!.qty = next;
    },
    removed(state, action: PayloadAction<string>) {
      const index = state.lines.findIndex((item) => item.id === action.payload);
      if (index >= 0) state.lines.splice(index, 1);
    },
    promoApplied(state, action: PayloadAction<string>) {
      const code = normalizePromoCode(action.payload);
      const error = promoError(code, subtotalOf(state.lines));
      if (error) {
        state.promoError = error;
      } else {
        state.promoCode = code;
        state.promoError = null;
      }
    },
    promoRemoved(state) {
      state.promoCode = null;
      state.promoError = null;
    },
    cleared: () => initialState,
  },
});

const { added, qtySet, removed, promoApplied, promoRemoved, cleared } = cartSlice.actions;

function makeStore(initialLines: readonly CartLine[]) {
  return configureStore({
    reducer: cartSlice.reducer,
    preloadedState: { ...initialState, lines: [...initialLines] },
  });
}

type CartStore = ReturnType<typeof makeStore>;
type RootState = ReturnType<CartStore['getState']>;

const useAppSelector = useSelector.withTypes<RootState>();
const useAppDispatch = useDispatch.withTypes<CartStore['dispatch']>();

const selectLines = (state: RootState) => state.lines;
const selectPromoCode = (state: RootState) => state.promoCode;
const selectPromoError = (state: RootState) => state.promoError;
const selectIds = (state: RootState) => state.lines.map((line) => line.id);
// Memoized on their inputs: a new promo error does not recompute the summary.
const selectSummary = createSelector([selectLines, selectPromoCode], summarize);
const selectPromo = createSelector([selectPromoCode, selectPromoError], (code, error) => ({ code, error }));

function ReduxCartProvider({ children, initialLines = [] }: CartProviderProps): ReactElement {
  const [store] = useState(() => makeStore(initialLines));
  return <Provider store={store}>{children}</Provider>;
}

export const reduxCart: CartAdapter = {
  name: 'Redux Toolkit',
  CartProvider: ReduxCartProvider,
  // selectIds builds a new array every time; shallowEqual keeps the old one if the ids are the same.
  useCartIds: () => useAppSelector(selectIds, shallowEqual),
  useCartLine: (id) => useAppSelector((state) => state.lines.find((line) => line.id === id)),
  useCartSummary: () => useAppSelector(selectSummary),
  usePromo: () => useAppSelector(selectPromo),
  useCartActions: () => {
    const dispatch = useAppDispatch();
    return useMemo<CartActions>(
      () => ({
        add: (product) => dispatch(added(product)),
        setQty: (id, qty) => dispatch(qtySet({ id, qty })),
        remove: (id) => dispatch(removed(id)),
        applyPromo: (input) => dispatch(promoApplied(input)),
        removePromo: () => dispatch(promoRemoved()),
        clear: () => dispatch(cleared()),
      }),
      [dispatch],
    );
  },
};
