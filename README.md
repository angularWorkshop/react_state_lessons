# TanStack Query: useSuspenseQuery and Error Boundaries

Lesson branch for the EduTec course "State management in React".

## Goal

Move loading and error states out of the component: Suspense shows the fallback, a hand-written error boundary shows the error and retries failed queries through QueryErrorResetBoundary.

## Requirements

- `ErrorBoundary` is a class component: `fallback({ error, reset })`, `onReset` is called on reset, a change in `resetKeys` resets it automatically
- `QueryBoundary` combines `QueryErrorResetBoundary`, `ErrorBoundary` and `Suspense`; the fallback shows `role="alert"` `Something went wrong: <message>` and `Try again`
- `ProfileView` loads the user and the posts in parallel with suspense queries (no waterfall) and renders data without loading checks
- `Try again` fetches the failed query again; picking another user resets the boundary
- switching users runs in a transition: the current profile stays with `Switching…` instead of the `Loading profile…` fallback; a cached profile shows at once

## Files to edit

- `src/components/query-error-boundary.tsx`
- `src/components/profile-view.tsx`
- `src/components/profile-screen.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
