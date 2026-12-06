import type { ProductFilters } from './products';

// The only place that knows how product keys are built.
// Keys go from general to specific, so a shorter key is a prefix of every longer one:
//   ['products']                                   — everything about products
//   ['products', 'list']                           — every list
//   ['products', 'list', { category, search }]     — one list
//   ['products', 'detail']                         — every product card
//   ['products', 'detail', 3]                      — one product card

export function normalizeFilters(filters: ProductFilters): ProductFilters {
  return { category: filters.category, search: filters.search.trim().toLowerCase() };
}

export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (filters: ProductFilters) => [...productKeys.lists(), normalizeFilters(filters)] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: number) => [...productKeys.details(), id] as const,
};
