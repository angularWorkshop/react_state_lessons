import { createContext, useContext, useMemo, useReducer, type ReactElement, type ReactNode } from 'react';

import { cartReducer, type CartItem, type CartState } from './cart-reducer';
import type { Product } from './products';

export interface CartActions {
  add: (product: Product) => void;
  setQuantity: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

// Two contexts: the state changes often, the actions never. A component that only
// dispatches reads the actions context and is not touched by cart updates.
const CartStateContext = createContext<CartState | null>(null);
const CartActionsContext = createContext<CartActions | null>(null);

interface CartProviderProps {
  children: ReactNode;
  initialItems?: CartItem[];
}

export function CartProvider({ children, initialItems = [] }: CartProviderProps): ReactElement {
  const [state, dispatch] = useReducer(cartReducer, initialItems, (items): CartState => ({ items }));

  // dispatch is stable, so the actions object is created once per provider.
  const actions = useMemo<CartActions>(
    () => ({
      add: (product) => dispatch({ type: 'added', product }),
      setQuantity: (id, qty) => dispatch({ type: 'quantityChanged', id, qty }),
      remove: (id) => dispatch({ type: 'removed', id }),
      clear: () => dispatch({ type: 'cleared' }),
    }),
    [],
  );

  return (
    <CartActionsContext.Provider value={actions}>
      <CartStateContext.Provider value={state}>{children}</CartStateContext.Provider>
    </CartActionsContext.Provider>
  );
}

export function useCart(): CartState {
  const state = useContext(CartStateContext);
  if (state === null) {
    throw new Error('useCart must be used inside <CartProvider>');
  }
  return state;
}

export function useCartActions(): CartActions {
  const actions = useContext(CartActionsContext);
  if (actions === null) {
    throw new Error('useCartActions must be used inside <CartProvider>');
  }
  return actions;
}
