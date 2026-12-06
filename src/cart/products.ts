export interface Product {
  id: string;
  name: string;
  price: number;
}

export const PRODUCTS: Product[] = [
  { id: 'keyboard', name: 'Keyboard', price: 50 },
  { id: 'mouse', name: 'Mouse', price: 20 },
  { id: 'monitor', name: 'Monitor', price: 200 },
];

// Discount in percent.
export const COUPONS: Record<string, number> = {
  SAVE10: 10,
  HALF: 50,
};
