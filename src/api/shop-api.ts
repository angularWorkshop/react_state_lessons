export type Category = 'books' | 'games' | 'music';

export interface Product {
  id: string;
  title: string;
  price: number;
  category: Category;
}

export interface OrderLine {
  productId: string;
  quantity: number;
}

export interface ShopApi {
  placeOrder(lines: OrderLine[]): Promise<{ orderId: string }>;
}

export const PRODUCTS: Product[] = [
  { id: 'p1', title: 'Refactoring', price: 45, category: 'books' },
  { id: 'p2', title: 'Celeste', price: 20, category: 'games' },
  { id: 'p3', title: 'Kind of Blue', price: 15, category: 'music' },
  { id: 'p4', title: 'Clean Architecture', price: 35, category: 'books' },
  { id: 'p5', title: 'Hades', price: 25, category: 'games' },
];

// A fake backend for the browser preview: more than three copies of anything are "out of stock".
export function createFakeShopApi(latencyMs = 400): ShopApi {
  let next = 100;
  return {
    placeOrder(lines) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (lines.some((line) => line.quantity > 3)) reject(new Error('Out of stock'));
          else resolve({ orderId: `A-${(next += 1)}` });
        }, latencyMs);
      });
    },
  };
}
