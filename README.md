# TanStack Query: Query Keys and Cache

Lesson branch for the EduTec course "State management in React".

## Goal

Build a query key factory for a product catalog and use it so that every list and every product card gets its own cache entry, and refreshing lists does not touch the cards.

## Requirements

- `productKeys`: `all` is `['products']`, `lists()` is `['products', 'list']`, `list(filters)` is `['products', 'list', normalizedFilters]`, `details()` is `['products', 'detail']`, `detail(id)` is `['products', 'detail', id]`
- `normalizeFilters` trims the search and lower-cases it; the list key and the request use the same normalized filters
- lists and cards have `staleTime: 60_000`: going back to a loaded category, search or card does not hit the server
- `placeholderData: keepPreviousData`: the old list stays on screen with `Updating…` while the next one loads
- an empty result shows `No products`, but not while the old list is a placeholder
- `Refresh list` invalidates `productKeys.lists()`: the active list is refetched, inactive lists become stale, product cards are not touched
- components never write keys by hand (`queryKey: [...]`), they use the factory

## Files to edit

- `src/api/product-keys.ts`
- `src/components/product-catalog.tsx`
- `src/components/product-details.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
