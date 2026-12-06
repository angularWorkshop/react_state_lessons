import { create } from 'zustand';

import type { AppState } from './types';

// TODO: build the store from the two slices (createSessionSlice and createCartSlice).
// Both slice creators receive the same (set, get, store) arguments.
export const useAppStore = create<AppState>()(() => ({
  user: null,
  token: null,
  cart: [],
  login: () => {},
  logout: () => {},
  addToCart: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
}));
