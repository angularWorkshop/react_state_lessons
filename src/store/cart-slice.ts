import type { StateCreator } from 'zustand';

import type { AppState, CartSlice } from './types';

export const createCartSlice: StateCreator<AppState, [], [], CartSlice> = (_set, _get) => ({
  cart: [],

  // TODO: ignore while nobody is signed in (`user` lives in the session slice);
  // a new product gets qty 1, a known one gets qty + 1 (new array, new item object)
  addToCart: (_productId) => {},

  // TODO: qty - 1, drop the item at 0; an unknown product must not notify subscribers
  removeFromCart: (_productId) => {},

  // TODO: empty the cart; an already empty cart must not notify subscribers
  clearCart: () => {},
});

// TODO: total number of items (sum of qty)
export function selectCartCount(state: Pick<AppState, 'cart'>): number {
  return state.cart.length;
}
