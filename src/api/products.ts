// Fake backend. Every request is written to `calls`, so tests know exactly what went to the server.

export type Category = 'all' | 'books' | 'games';

export interface ProductFilters {
  category: Category;
  search: string;
}

export interface Product {
  id: number;
  name: string;
  category: Exclude<Category, 'all'>;
  price: number;
}

const PRODUCTS: Product[] = [
  { id: 1, name: 'Clean Code', category: 'books', price: 32 },
  { id: 2, name: 'Refactoring', category: 'books', price: 41 },
  { id: 3, name: 'Chess', category: 'games', price: 25 },
  { id: 4, name: 'Go board', category: 'games', price: 60 },
  { id: 5, name: 'Chess puzzles', category: 'books', price: 18 },
];

export const calls: string[] = [];

export function resetCalls(): void {
  calls.length = 0;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const productsApi = {
  async list(filters: ProductFilters): Promise<Product[]> {
    calls.push(`list ${filters.category} "${filters.search}"`);
    await delay(20);
    const search = filters.search.toLowerCase();
    return PRODUCTS.filter(
      (product) =>
        (filters.category === 'all' || product.category === filters.category) &&
        product.name.toLowerCase().includes(search),
    );
  },

  async detail(id: number): Promise<Product> {
    calls.push(`detail ${id}`);
    await delay(20);
    const product = PRODUCTS.find((item) => item.id === id);
    if (!product) throw new Error(`Product ${id} not found`);
    return { ...product };
  },
};
