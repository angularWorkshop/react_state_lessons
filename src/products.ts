export interface Product {
  id: string;
  name: string;
  price: number;
  inStock: boolean;
}

export type SortBy = 'featured' | 'name' | 'price';

export const PRODUCTS: Product[] = [
  { id: 'p1', name: 'React Handbook', price: 25, inStock: true },
  { id: 'p2', name: 'TypeScript Deep Dive', price: 40, inStock: false },
  { id: 'p3', name: 'React Patterns', price: 30, inStock: false },
  { id: 'p4', name: 'Vite Cookbook', price: 15, inStock: true },
  { id: 'p5', name: 'Testing React Apps', price: 35, inStock: true },
];
