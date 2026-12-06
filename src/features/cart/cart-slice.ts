import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  productId: string;
  qty: number;
}

export interface CartState {
  items: CartItem[];
}

const initialState: CartState = { items: [] };

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addedToCart(state, action: PayloadAction<string>) {
      const item = state.items.find((entry) => entry.productId === action.payload);
      if (item) item.qty += 1;
      else state.items.push({ productId: action.payload, qty: 1 });
    },
    qtyChanged(state, action: PayloadAction<{ productId: string; qty: number }>) {
      const { productId, qty } = action.payload;
      if (qty <= 0) {
        state.items = state.items.filter((entry) => entry.productId !== productId);
        return;
      }
      const item = state.items.find((entry) => entry.productId === productId);
      if (item) item.qty = qty;
    },
    cartCleared(state) {
      state.items = [];
    },
  },
});

export const { addedToCart, qtyChanged, cartCleared } = cartSlice.actions;
