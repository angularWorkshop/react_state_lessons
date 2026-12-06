# TanStack Query: useInfiniteQuery

Lesson branch for the EduTec course "State management in React".

## Goal

Build a cursor-paginated comment feed with "Load more" that keeps at most three pages in memory and can load dropped pages back.

## Requirements

- `useComments` uses `useInfiniteQuery` with `initialPageParam: 0`, `getNextPageParam` and `getPreviousPageParam` from the page cursors and `maxPages: 3`
- `Load more` appends the next page, shows `Loading more…` and is disabled while loading; two quick clicks send one request
- after the last page there is no `Load more` and `No more comments` is shown; an empty feed shows `No comments yet`
- a failed next page keeps the loaded comments and shows `Could not load more`; `Load more` retries the same cursor
- a failed first page shows `Could not load comments` and `Retry`
- once the oldest page is dropped, `Load previous` loads it back (`Loading previous…` while loading)

## Files to edit

- `src/queries/comment-queries.ts`
- `src/components/comment-feed.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
