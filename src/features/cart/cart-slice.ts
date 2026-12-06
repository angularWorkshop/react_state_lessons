import { createAsyncThunk, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Product, ShopApi } from '../../api/shop-api';
import type { RootState } from '../../app/store';

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  status: 'idle' | 'submitting' | 'succeeded' | 'failed';
  error: string | null;
  lastOrderId: string | null;
}

const initialState: CartState = { items: [], status: 'idle', error: null, lastOrderId: null };

export const placeOrder = createAsyncThunk<
  { orderId: string },
  void,
  { state: RootState; extra: { api: ShopApi }; rejectValue: string }
>('cart/placeOrder', async (_, { getState, extra, rejectWithValue }) => {
  const lines = getState().cart.items.map(({ productId, quantity }) => ({ productId, quantity }));
  try {
    return await extra.api.placeOrder(lines);
  } catch (error) {
    // Without rejectWithValue the rejected action has no payload, only a serialized `error`.
    return rejectWithValue(error instanceof Error ? error.message : 'Order failed');
  }
});

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    itemAdded(state, action: PayloadAction<Product>) {
      const { id, title, price } = action.payload;
      const line = state.items.find((item) => item.productId === id);
      if (line) line.quantity += 1;
      else state.items.push({ productId: id, title, price, quantity: 1 });
      state.status = 'idle';
    },
    // Either mutate the draft or return a new state. Never both.
    itemRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.productId !== action.payload);
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'submitting';
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = [];
        state.lastOrderId = action.payload.orderId;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error.message ?? 'Order failed';
      });
  },
});

export const { itemAdded, itemRemoved } = cartSlice.actions;

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartTotal = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0),
);
