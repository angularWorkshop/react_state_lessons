import { COUPONS } from './products';
import type { CartAction, CartState } from './types';

export const initialCartState: CartState = { items: [], coupon: null };

export function assertNever(value: never): never {
  throw new Error(`Unknown action: ${(value as { type?: unknown }).type}`);
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'added': {
      const { product } = action;
      const exists = state.items.some((item) => item.productId === product.id);
      if (exists) {
        // FIX: a new object for the changed item instead of `existing.quantity += 1`.
        return {
          ...state,
          items: state.items.map((item) =>
            item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        };
      }
      // FIX: a new array instead of `state.items.push(...)`.
      return {
        ...state,
        items: [...state.items, { productId: product.id, name: product.name, price: product.price, quantity: 1 }],
      };
    }

    case 'removed': {
      // FIX: findIndex + splice removed the last item when the id was unknown.
      if (!state.items.some((item) => item.productId === action.productId)) {
        return state;
      }
      return { ...state, items: state.items.filter((item) => item.productId !== action.productId) };
    }

    case 'quantityChanged': {
      if (!state.items.some((item) => item.productId === action.productId)) {
        return state;
      }
      // FIX: zero or a negative quantity removes the line.
      if (!(action.quantity > 0)) {
        return { ...state, items: state.items.filter((item) => item.productId !== action.productId) };
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === action.productId ? { ...item, quantity: action.quantity } : item,
        ),
      };
    }

    case 'couponApplied':
      if (!Object.hasOwn(COUPONS, action.code) || state.coupon === action.code) {
        return state;
      }
      return { ...state, coupon: action.code };

    // FIX: this action was in the union but fell into `default: return state`.
    case 'couponRemoved':
      return state.coupon === null ? state : { ...state, coupon: null };

    case 'cleared':
      return initialCartState;

    default:
      return assertNever(action);
  }
}
