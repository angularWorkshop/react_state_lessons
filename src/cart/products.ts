export interface Product {
  id: string;
  name: string;
  price: number;
}

export const PRODUCTS: Product[] = [
  { id: 'espresso', name: 'Espresso', price: 2.1 },
  { id: 'latte', name: 'Latte', price: 3.4 },
  { id: 'cookie', name: 'Cookie', price: 0.1 },
];
