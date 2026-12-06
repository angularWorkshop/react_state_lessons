# Zustand: Loading, Errors and Request Cancellation (find and fix)

Lesson branch for the EduTec course "State management in React".

## Goal

A product search with an async Zustand action looks finished but breaks on slow networks, fast typing, server errors and cancellation. Find and fix the bugs.

## Requirements

- the query is URL-encoded and stays one parameter
- HTTP error statuses become `Request failed: <status>` errors; network errors show their message
- the AbortSignal reaches `fetch`; a new search, an empty query and `cancel()` abort the request in flight
- an aborted request never turns into an error
- a slow answer to an old query never overwrites the result of a newer one
- an empty query does not hit the network and resets the state to `idle`

## Files to edit

- `src/api/products.ts`
- `src/store/search-store.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
