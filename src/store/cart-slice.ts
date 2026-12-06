import type { StateCreator } from 'zustand';

import type { AppState, CartSlice } from './types';

export const createCartSlice: StateCreator<AppState, [], [], CartSlice> = (set, get) => ({
  cart: [],

  addToCart: (productId) => {
    // Cross-slice read: `user` belongs to the session slice.
    if (!get().user) return;
    set((state) => {
      const existing = state.cart.find((item) => item.productId === productId);
      if (!existing) return { cart: [...state.cart, { productId, qty: 1 }] };
      return {
        cart: state.cart.map((item) => (item === existing ? { ...item, qty: item.qty + 1 } : item)),
      };
    });
  },

  removeFromCart: (productId) =>
    set((state) => {
      const existing = state.cart.find((item) => item.productId === productId);
      if (!existing) return state;
      if (existing.qty === 1) return { cart: state.cart.filter((item) => item !== existing) };
      return { cart: state.cart.map((item) => (item === existing ? { ...item, qty: item.qty - 1 } : item)) };
    }),

  clearCart: () => set((state) => (state.cart.length === 0 ? state : { cart: [] })),
});

export function selectCartCount(state: Pick<AppState, 'cart'>): number {
  return state.cart.reduce((sum, item) => sum + item.qty, 0);
}
