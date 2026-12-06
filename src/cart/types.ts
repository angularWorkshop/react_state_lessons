import type { Product } from './products';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  coupon: string | null;
}

export type CartAction =
  | { type: 'added'; product: Product }
  | { type: 'removed'; productId: string }
  | { type: 'quantityChanged'; productId: string; quantity: number }
  | { type: 'couponApplied'; code: string }
  | { type: 'couponRemoved' }
  | { type: 'cleared' };
