// TODO: finish the Redux Toolkit adapter.
// - Write the remaining reducers next to `added`. Immer returns the old state when a reducer writes nothing,
//   so a no-op action re-renders nobody: just do not write.
// - Add memoized selectors (createSelector) for the summary and the promo, and make the hooks below stable:
//   a quantity change must not re-render other rows or the id list, a promo error must not re-render the summary.
// - useCartActions() must return the same object on every render of a component.
import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useState, type ReactElement } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';

import type { CartAdapter, CartProviderProps } from '../cart/contract';
import { MAX_QTY, summarize, type CartActions, type CartLine, type Product } from '../cart/model';

interface CartSliceState {
  lines: CartLine[];
  promoCode: string | null;
  promoError: string | null;
}

const initialState: CartSliceState = { lines: [], promoCode: null, promoError: null };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    added(state, action: PayloadAction<Product>) {
      const line = state.lines.find((item) => item.id === action.payload.id);
      if (!line) state.lines.push({ ...action.payload, qty: 1 });
      else if (line.qty < MAX_QTY) line.qty += 1;
    },
    // TODO: qtySet, removed, promoApplied, promoRemoved, cleared
  },
});

const { added } = cartSlice.actions;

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

function ReduxCartProvider({ children, initialLines = [] }: CartProviderProps): ReactElement {
  const [store] = useState(() => makeStore(initialLines));
  return <Provider store={store}>{children}</Provider>;
}

export const reduxCart: CartAdapter = {
  name: 'Redux Toolkit',
  CartProvider: ReduxCartProvider,
  useCartIds: () => useAppSelector((state) => state.lines).map((line) => line.id),
  useCartLine: (id) => useAppSelector((state) => state.lines).find((line) => line.id === id),
  useCartSummary: () => summarize(useAppSelector((state) => state.lines), useAppSelector((state) => state.promoCode)),
  usePromo: () => ({
    code: useAppSelector((state) => state.promoCode),
    error: useAppSelector((state) => state.promoError),
  }),
  useCartActions: () => {
    const dispatch = useAppDispatch();
    const actions: CartActions = {
      add: (product) => dispatch(added(product)),
      setQty: () => {},
      remove: () => {},
      applyPromo: () => {},
      removePromo: () => {},
      clear: () => {},
    };
    return actions;
  },
};
