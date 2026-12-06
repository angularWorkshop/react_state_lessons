export type Category = 'books' | 'games' | 'music';

export interface Product {
  id: number;
  name: string;
  category: Category;
  price: number;
  inStock: boolean;
}

export const PAGE_SIZE = 5;

export const PRODUCTS: readonly Product[] = [
  { id: 1, name: 'Clean Code', category: 'books', price: 32, inStock: true },
  { id: 2, name: 'Dune', category: 'books', price: 18, inStock: true },
  { id: 3, name: 'Refactoring', category: 'books', price: 41, inStock: false },
  { id: 4, name: 'The Pragmatic Programmer', category: 'books', price: 36, inStock: true },
  { id: 5, name: 'Solaris', category: 'books', price: 15, inStock: false },
  { id: 6, name: 'Celeste', category: 'games', price: 20, inStock: true },
  { id: 7, name: 'Hades', category: 'games', price: 25, inStock: true },
  { id: 8, name: 'Outer Wilds', category: 'games', price: 25, inStock: false },
  { id: 9, name: 'Tetris Effect', category: 'games', price: 40, inStock: true },
  { id: 10, name: 'Abbey Road', category: 'music', price: 29, inStock: false },
  { id: 11, name: 'Kind of Blue', category: 'music', price: 22, inStock: false },
  { id: 12, name: 'OK Computer', category: 'music', price: 27, inStock: false },
  { id: 13, name: 'Rumours', category: 'music', price: 24, inStock: false },
];
