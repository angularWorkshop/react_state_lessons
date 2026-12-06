import type { ProductFilters } from './products';

// TODO: a query key factory — the only place that knows how product keys are built.
// Keys go from general to specific, so a shorter key is a prefix of every longer one:
//   all       ['products']
//   lists()   ['products', 'list']
//   list(f)   ['products', 'list', { category, search }]   — filters already normalized
//   details() ['products', 'detail']
//   detail(id) ['products', 'detail', id]
// Build every key from the shorter one instead of repeating strings.

// TODO: trim the search and lower-case it, so "Chess" and " chess " are the same list.
export function normalizeFilters(filters: ProductFilters): ProductFilters {
  return filters;
}

export const productKeys = {
  all: ['products'] as const,
  lists: () => ['products'] as readonly unknown[],
  list: (_filters: ProductFilters) => ['products'] as readonly unknown[],
  details: () => ['products'] as readonly unknown[],
  detail: (_id: number) => ['products'] as readonly unknown[],
};
