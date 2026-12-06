import type { StateCreator } from 'zustand';

import type { AppState, SessionSlice } from './types';

// The slice knows the shape of the WHOLE store (AppState), so it may touch other slices.
export const createSessionSlice: StateCreator<AppState, [], [], SessionSlice> = (set, get) => ({
  user: null,
  token: null,

  login: (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const previous = get().user;
    const token = `token-${trimmed.toLowerCase().replace(/\s+/g, '-')}`;
    // Another person signs in on the same device: the previous cart must not leak to them.
    if (previous && previous.name !== trimmed) {
      set({ user: { name: trimmed }, token, cart: [] });
    } else {
      set({ user: { name: trimmed }, token });
    }
  },

  logout: () => set({ user: null, token: null, cart: [] }),
});
