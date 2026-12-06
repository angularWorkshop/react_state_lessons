# URL State 1: Filters, Sorting and Pagination in the Query String

Lesson branch for the EduTec course "State management in React".

## Goal

Make the URL the only source of truth for a product catalog: parse and validate search params, write them back without defaults, and let Back / Forward restore the screen.

## Requirements

- `useLocationSearch()` reads `window.location.search` through `useSyncExternalStore` and re-renders on `popstate` and after `navigate()`
- `navigate(search, { replace })` uses `pushState` or `replaceState`, keeps the path and the hash, and does nothing when the URL would not change
- `parseCatalogParams` falls back to the default value field by field for missing or broken params (`page=abc`, `page=0`, `sort=zzz`)
- `serializeCatalogParams` leaves defaults out, writes catalog keys in a fixed order and keeps foreign params such as `utm_source`
- `selectCatalog` filters, sorts with a name tie-break without mutating the source, paginates and clamps the page
- `useCatalogParams()` keeps no copy of the params in React state, resets the page on filter changes, pushes a history entry per user action and rewrites broken links with `replaceState`

## Files to edit

- `src/url/location-store.ts`
- `src/url/catalog-params.ts`
- `src/url/use-catalog-params.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
