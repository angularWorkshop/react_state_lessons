import type { Product, SortBy } from './products';

export function filterProducts(products: Product[], query: string, inStockOnly: boolean): Product[] {
  const normalized = query.trim().toLowerCase();

  return products.filter((product) => {
    if (inStockOnly && !product.inStock) {
      return false;
    }

    return product.name.toLowerCase().includes(normalized);
  });
}

export function sortProducts(products: Product[], sortBy: SortBy): Product[] {
  if (sortBy === 'featured') {
    return products;
  }
  // Array.prototype.sort works in place, so sort a copy.
  return [...products].sort((a, b) => (sortBy === 'price' ? a.price - b.price : a.name.localeCompare(b.name)));
}
