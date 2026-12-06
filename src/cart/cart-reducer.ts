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
  // TODO: implement every case without mutating `state`.
  // If an action changes nothing, return the SAME `state` object:
  // useReducer then skips the render of the provider and of every consumer.
  switch (action.type) {
    case 'added':
      // TODO: a new product goes to the end with qty 1, an existing one gets qty + 1
      return state;

    case 'quantityChanged':
      // TODO: round down; qty <= 0 removes the item; unknown id or the same qty → no change
      return state;

    case 'removed':
      // TODO: remove by id; unknown id → no change
      return state;

    case 'cleared':
      // TODO: empty the cart; an already empty cart → no change
      return state;

    default:
      return assertNever(action);
  }
}
