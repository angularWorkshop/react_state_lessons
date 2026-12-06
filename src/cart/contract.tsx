import { createContext, useContext, type ComponentType, type ReactElement, type ReactNode } from 'react';

import type { CartActions, CartLine, CartSummary, PromoState } from './model';

export interface CartProviderProps {
  children?: ReactNode;
  /** Lines the cart starts with. Read once, when the provider mounts. */
  initialLines?: readonly CartLine[];
}

/**
 * What the UI needs from a state library. Every adapter (Zustand, Redux Toolkit, Jotai)
 * implements the same hooks with the same guarantees:
 *
 * - every CartProvider owns a separate store;
 * - useCartActions() returns the same object on every render of one component (different components may get different objects);
 * - useCartIds() keeps its reference while only quantities change;
 * - useCartLine(id) keeps its reference while that line does not change;
 * - useCartSummary() and usePromo() keep their references while their values are equal;
 * - a call that changes nothing (setQty to the same value, remove of an unknown id) re-renders nobody.
 */
export interface CartAdapter {
  name: string;
  CartProvider: ComponentType<CartProviderProps>;
  useCartIds(): readonly string[];
  useCartLine(id: string): CartLine | undefined;
  useCartSummary(): CartSummary;
  usePromo(): PromoState;
  useCartActions(): CartActions;
}

const AdapterContext = createContext<CartAdapter | null>(null);

interface CartRootProps extends CartProviderProps {
  adapter: CartAdapter;
}

/** Picks the library for everything below. The adapter must not change while mounted. */
export function CartRoot({ adapter, initialLines, children }: CartRootProps): ReactElement {
  const { CartProvider } = adapter;
  return (
    <AdapterContext.Provider value={adapter}>
      <CartProvider initialLines={initialLines}>{children}</CartProvider>
    </AdapterContext.Provider>
  );
}

function useAdapter(): CartAdapter {
  const adapter = useContext(AdapterContext);
  if (!adapter) throw new Error('Cart hooks must be used inside <CartRoot>');
  return adapter;
}

// The UI imports only these. It does not know which library is underneath.
export const useCartIds = (): readonly string[] => useAdapter().useCartIds();
export const useCartLine = (id: string): CartLine | undefined => useAdapter().useCartLine(id);
export const useCartSummary = (): CartSummary => useAdapter().useCartSummary();
export const usePromo = (): PromoState => useAdapter().usePromo();
export const useCartActions = (): CartActions => useAdapter().useCartActions();
