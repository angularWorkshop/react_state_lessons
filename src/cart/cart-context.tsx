import { createContext, useContext, useReducer, type ReactElement, type ReactNode } from 'react';

import { cartReducer, type CartItem, type CartState } from './cart-reducer';
import type { Product } from './products';

export interface CartActions {
  add: (product: Product) => void;
  setQuantity: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

interface CartContextValue {
  state: CartState;
  actions: CartActions;
}

// TODO: one context for everything means every consumer re-renders on every cart change,
// even a list of "Add" buttons that never reads the cart.
// Split it into two contexts: one for the state, one for the actions.
const CartContext = createContext<CartContextValue | null>(null);

interface CartProviderProps {
  children: ReactNode;
  initialItems?: CartItem[];
}

export function CartProvider({ children, initialItems = [] }: CartProviderProps): ReactElement {
  const [state, dispatch] = useReducer(cartReducer, initialItems, (items): CartState => ({ items }));

  // TODO: these objects are created on every render of the provider.
  // Make the actions object stable (dispatch never changes) and pass each context a stable value.
  const actions: CartActions = {
    add: (product) => dispatch({ type: 'added', product }),
    setQuantity: (id, qty) => dispatch({ type: 'quantityChanged', id, qty }),
    remove: (id) => dispatch({ type: 'removed', id }),
    clear: () => dispatch({ type: 'cleared' }),
  };

  return <CartContext.Provider value={{ state, actions }}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  // TODO: outside the provider throw new Error('useCart must be used inside <CartProvider>')
  return useContext(CartContext)!.state;
}

export function useCartActions(): CartActions {
  // TODO: outside the provider throw new Error('useCartActions must be used inside <CartProvider>')
  return useContext(CartContext)!.actions;
}
