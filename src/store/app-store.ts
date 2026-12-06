import { create } from 'zustand';

import { createCartSlice } from './cart-slice';
import { createSessionSlice } from './session-slice';
import type { AppState } from './types';

export const useAppStore = create<AppState>()((...args) => ({
  ...createSessionSlice(...args),
  ...createCartSlice(...args),
}));
