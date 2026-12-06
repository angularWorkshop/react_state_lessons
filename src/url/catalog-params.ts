import type { Category, Product } from '../data/products';

export type CategoryFilter = 'all' | Category;
export type SortOrder = 'name' | 'price-asc' | 'price-desc';

export interface CatalogParams {
  category: CategoryFilter;
  inStock: boolean;
  sort: SortOrder;
  page: number;
}

export const CATEGORY_FILTERS: readonly CategoryFilter[] = ['all', 'books', 'games', 'music'];
export const SORT_ORDERS: readonly SortOrder[] = ['name', 'price-asc', 'price-desc'];

export const DEFAULT_PARAMS: CatalogParams = { category: 'all', inStock: false, sort: 'name', page: 1 };

/** Query keys owned by the catalog. Everything else in the URL belongs to someone else. */
export const CATALOG_KEYS = ['category', 'stock', 'sort', 'page'] as const;

function oneOf<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

function parsePage(value: string | null): number {
  if (value === null || !/^\d+$/.test(value)) return DEFAULT_PARAMS.page;
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : DEFAULT_PARAMS.page;
}

export function parseCatalogParams(search: string): CatalogParams {
  const query = new URLSearchParams(search);
  return {
    category: oneOf(query.get('category'), CATEGORY_FILTERS, DEFAULT_PARAMS.category),
    inStock: query.get('stock') === '1',
    sort: oneOf(query.get('sort'), SORT_ORDERS, DEFAULT_PARAMS.sort),
    page: parsePage(query.get('page')),
  };
}

/**
 * Builds the query string for `params` on top of `base`: foreign keys from `base` stay,
 * catalog keys are rewritten in a fixed order, default values are left out.
 * Returns '' or a string that starts with '?'.
 */
export function serializeCatalogParams(params: CatalogParams, base = ''): string {
  const query = new URLSearchParams(base);
  for (const key of CATALOG_KEYS) query.delete(key);

  if (params.category !== DEFAULT_PARAMS.category) query.set('category', params.category);
  if (params.inStock) query.set('stock', '1');
  if (params.sort !== DEFAULT_PARAMS.sort) query.set('sort', params.sort);
  if (params.page !== DEFAULT_PARAMS.page) query.set('page', String(params.page));

  const result = query.toString();
  return result ? `?${result}` : '';
}

export interface CatalogView {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
}

const byName = (a: Product, b: Product) => a.name.localeCompare(b.name);

const comparators: Record<SortOrder, (a: Product, b: Product) => number> = {
  name: byName,
  'price-asc': (a, b) => a.price - b.price || byName(a, b),
  'price-desc': (a, b) => b.price - a.price || byName(a, b),
};

export function selectCatalog(products: readonly Product[], params: CatalogParams, pageSize: number): CatalogView {
  const matching = products
    .filter((product) => params.category === 'all' || product.category === params.category)
    .filter((product) => !params.inStock || product.inStock);
  // filter() already returned a copy, so sorting does not touch the source array.
  matching.sort(comparators[params.sort]);

  const totalPages = Math.max(1, Math.ceil(matching.length / pageSize));
  const page = Math.min(params.page, totalPages);
  return {
    items: matching.slice((page - 1) * pageSize, page * pageSize),
    total: matching.length,
    page,
    totalPages,
  };
}
