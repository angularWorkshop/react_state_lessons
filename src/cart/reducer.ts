import { COUPONS } from './products';
import type { CartAction, CartState } from './types';

// TODO: find and fix the bugs.
// Users say the cart "sometimes" counts wrong, a button now and then does nothing,
// and an empty cart is not always empty. The code below compiles and looks reasonable.
// The tests describe how the cart must behave; the theory explains what to look for.
export const initialCartState: CartState = { items: [], coupon: null };

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'added': {
      const { product } = action;
      const existing = state.items.find((item) => item.productId === product.id);
      if (existing) {
        existing.quantity += 1;
        return { ...state, items: [...state.items] };
      }
      state.items.push({ productId: product.id, name: product.name, price: product.price, quantity: 1 });
      return { ...state };
    }

    case 'removed': {
      const items = [...state.items];
      items.splice(
        items.findIndex((item) => item.productId === action.productId),
        1,
      );
      return { ...state, items };
    }

    case 'quantityChanged':
      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === action.productId ? { ...item, quantity: action.quantity } : item,
        ),
      };

    case 'couponApplied':
      if (!Object.hasOwn(COUPONS, action.code) || state.coupon === action.code) {
        return state;
      }
      return { ...state, coupon: action.code };

    case 'cleared':
      return initialCartState;

    default:
      return state;
  }
}
