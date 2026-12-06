import type { Product } from './products';

export interface CartItem extends Product {
  qty: number;
}

export interface CartState {
  items: CartItem[];
}

export type CartAction =
  | { type: 'added'; product: Product }
  | { type: 'quantityChanged'; id: string; qty: number }
  | { type: 'removed'; id: string }
  | { type: 'cleared' };

export const EMPTY_CART: CartState = { items: [] };

function assertNever(action: never): never {
  throw new Error(`Unknown action: ${JSON.stringify(action)}`);
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'added': {
      const existing = state.items.find((item) => item.id === action.product.id);
      if (!existing) {
        return { items: [...state.items, { ...action.product, qty: 1 }] };
      }
      return {
        items: state.items.map((item) => (item.id === existing.id ? { ...item, qty: item.qty + 1 } : item)),
      };
    }

    case 'quantityChanged': {
      const existing = state.items.find((item) => item.id === action.id);
      if (!existing) {
        return state;
      }
      const qty = Math.floor(action.qty);
      if (qty <= 0) {
        return { items: state.items.filter((item) => item.id !== action.id) };
      }
      if (qty === existing.qty) {
        return state;
      }
      return { items: state.items.map((item) => (item.id === action.id ? { ...item, qty } : item)) };
    }

    case 'removed': {
      // Returning the same object lets useReducer skip the render entirely.
      if (!state.items.some((item) => item.id === action.id)) {
        return state;
      }
      return { items: state.items.filter((item) => item.id !== action.id) };
    }

    case 'cleared':
      return state.items.length === 0 ? state : EMPTY_CART;

    default:
      return assertNever(action);
  }
}
