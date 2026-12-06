# TanStack Query: queryOptions and Prefetching

Lesson branch for the EduTec course "State management in React".

## Goal

Describe recipe queries once with queryOptions and use the same description to prefetch on hover, to load data before navigating and to render the page.

## Requirements

- `recipeQueries.list()` and `recipeQueries.detail(id)` are built with `queryOptions`: keys `['recipes', 'list']` and `['recipes', 'detail', id]`, `staleTime: 60_000`
- hovering or focusing a recipe prefetches it with `queryClient.query(...)`; fresh data is not requested again, a failed prefetch shows nothing
- a click loads the recipe before navigating (`queryClient.query` with `staleTime: 'static'`): `Opening <title>…` on the list meanwhile, cached data (even stale) opens at once
- a failed load keeps the list and shows `Could not open recipe`; when two recipes are clicked, the latest click wins
- `RecipePage` uses `useQuery(recipeQueries.detail(id))` and never shows `Loading recipe…` after a normal navigation
- components never write keys by hand

## Files to edit

- `src/queries/recipe-queries.ts`
- `src/components/recipe-list.tsx`
- `src/components/recipe-page.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
