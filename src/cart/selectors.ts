import { COUPONS } from './products';
import type { CartState } from './types';

export function selectSubtotal(state: CartState): number {
  return state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function selectItemCount(state: CartState): number {
  return state.items.reduce((sum, item) => sum + item.quantity, 0);
}

// FIX: the old version cached the total by `state.items` only and missed coupon changes.
// Summing three lines is cheap: no cache at all.
export function selectCartTotal(state: CartState): number {
  const discount = state.coupon === null ? 0 : (COUPONS[state.coupon] ?? 0);
  return Math.round(selectSubtotal(state) * (1 - discount / 100));
}
