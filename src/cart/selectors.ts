// TODO: the cart bugs are not only in reducer.ts.
import { COUPONS } from './products';
import type { CartItem, CartState } from './types';

export function selectSubtotal(state: CartState): number {
  return state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function selectItemCount(state: CartState): number {
  return state.items.reduce((sum, item) => sum + item.quantity, 0);
}

// The cart re-renders on every keystroke in the coupon field, so the total is cached.
let cachedItems: CartItem[] | null = null;
let cachedTotal = 0;

export function selectCartTotal(state: CartState): number {
  if (state.items === cachedItems) {
    return cachedTotal;
  }
  const discount = state.coupon === null ? 0 : (COUPONS[state.coupon] ?? 0);
  cachedItems = state.items;
  cachedTotal = Math.round(selectSubtotal(state) * (1 - discount / 100));
  return cachedTotal;
}
