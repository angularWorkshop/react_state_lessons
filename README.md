# TanStack Query: staleTime, gcTime and Refetch Policies

Lesson branch for the EduTec course "State management in React".

## Goal

Give each dashboard query its own freshness policy: app-wide defaults in the QueryClient and per-query overrides for rates, profile and a heavy report.

## Requirements

- `createQueryClient()` defaults: `staleTime: 10_000`, `gcTime: 5 * 60_000`, `refetchOnWindowFocus: false`
- news uses the defaults: a remount within 10 seconds does not hit the server, a later remount shows cached data and refetches in the background, window focus never refetches
- rates: `staleTime: 0`, refetch on window focus and on reconnect; while refetching the old numbers stay with `Refreshing…`
- the rates widget shows `Waiting for network…` (not `Loading rates…`) when mounted offline and loads as soon as the network is back
- profile: `staleTime: Infinity` — no refetch on remount, focus or reconnect, but `invalidateQueries` still refetches it
- report: `gcTime: 0` — removed from the cache as soon as the panel closes, generated again on reopen

## Files to edit

- `src/query-client.ts`
- `src/queries/dashboard-queries.ts`
- `src/components/rates-widget.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
