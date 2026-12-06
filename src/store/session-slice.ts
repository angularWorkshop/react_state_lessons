import type { StateCreator } from 'zustand';

import type { AppState, SessionSlice } from './types';

// TODO: the slice is typed with the WHOLE AppState, so `set` and `get` see the cart slice too.
export const createSessionSlice: StateCreator<AppState, [], [], SessionSlice> = (set) => ({
  user: null,
  token: null,

  // TODO: login(name)
  // - trim the name, ignore empty names
  // - user = { name }, token = 'token-' + name in lower case with spaces replaced by '-' ('Ann Lee' → 'token-ann-lee')
  // - if ANOTHER user was signed in, the cart starts empty; the same user keeps the cart
  login: (name) => set({ user: { name }, token: `token-${name}` }),

  // TODO: logout() clears the user, the token and the cart
  logout: () => set({ user: null }),
});
