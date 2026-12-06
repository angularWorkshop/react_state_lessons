import type { CartState } from './cart-reducer';

export interface CartTotals {
  count: number;
  total: number;
}

export function selectCartTotals(state: CartState): CartTotals {
  let count = 0;
  let cents = 0;
  for (const item of state.items) {
    count += item.qty;
    // Count in whole cents: 3 × 0.1 must be 0.3, not 0.30000000000000004.
    cents += Math.round(item.price * 100) * item.qty;
  }
  return { count, total: cents / 100 };
}

export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}
