import type { CartState } from './cart-reducer';

export interface CartTotals {
  count: number;
  total: number;
}

export function selectCartTotals(state: CartState): CartTotals {
  // TODO: count = sum of qty, total = sum of price × qty.
  // Prices are floats (0.1, 2.1): add them up in whole cents and divide by 100 at the end,
  // otherwise three cookies cost 0.30000000000000004.
  void state;
  return { count: 0, total: 0 };
}

export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}
