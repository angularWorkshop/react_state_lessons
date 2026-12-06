# TanStack Query: Paginated Queries and placeholderData

Lesson branch for the EduTec course "State management in React".

## Goal

Build a paged article list that never flashes an empty screen: keep the previous page while the next one loads and prefetch the next page in advance.

## Requirements

- `articlePageQuery(page)` returns the key `articleKeys.page(page)`, the request and `staleTime: 30_000`; the hook and the prefetch both use it
- `useArticlesPage(page)` uses `placeholderData: keepPreviousData` and prefetches `page + 1` with `queryClient.query(...)` once the real page is on screen, never from placeholder data and never past the last page
- while the next page is loading the old items stay, `Loading page N…` is shown, the list has `aria-busy="true"` and `Next` is disabled
- `Page N of M`, `Previous` disabled on the first page, `Next` disabled on the last one
- a failed page shows `Could not load page N` and a `Retry` button
- an empty list shows `No articles`

## Files to edit

- `src/queries/article-queries.ts`
- `src/components/article-pager.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
