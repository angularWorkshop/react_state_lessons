// TODO: parse, validate and serialize the catalog params, then derive the visible page.
// Broken values fall back to defaults one field at a time; defaults never go into the URL;
// keys that do not belong to the catalog (utm_source, ref...) must survive.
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

export function parseCatalogParams(search: string): CatalogParams {
  // TODO
  void search;
  return { ...DEFAULT_PARAMS };
}

/**
 * Builds the query string for `params` on top of `base`: foreign keys from `base` stay,
 * catalog keys are rewritten in a fixed order, default values are left out.
 * Returns '' or a string that starts with '?'.
 */
export function serializeCatalogParams(params: CatalogParams, base = ''): string {
  // TODO
  void params;
  void base;
  return '';
}

export interface CatalogView {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export function selectCatalog(products: readonly Product[], params: CatalogParams, pageSize: number): CatalogView {
  // TODO: filter by category and stock, sort (ties by name), cut out the page, clamp it to the last one
  void params;
  return { items: products.slice(0, pageSize), total: products.length, page: 1, totalPages: 1 };
}
