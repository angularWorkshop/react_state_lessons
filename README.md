# Jotai: Async Atoms, Suspense and loadable

Lesson branch for the EduTec course "State management in React".

## Goal

Load a user through an async atom and show it three ways: with Suspense and an error boundary, as a status line that never suspends, and as a badge that keeps the previous user while the next one loads.

## Requirements

- `userAtom` is an async atom derived from `userIdAtom`, passes the `signal` to the API and can be refreshed (`atomWithRefresh`); a stale response never wins a race
- `loadable(atom)` returns a cached atom with `{ state: 'loading' | 'hasData' | 'hasError' }` that never suspends and never throws (Jotai 3 has no built-in `loadable`)
- `userBadgeAtom` is built with `unwrap`: no suspense, keeps the previous user while loading, `null` on error
- `ErrorBoundary` is a class component with `getDerivedStateFromError`, a `fallback(error, reset)` render prop and `resetKeys`
- `App` wraps the card in `Suspense` inside the boundary; `Retry` refetches the user before clearing the error; switching the user clears the error without an extra request

## Files to edit

- `src/atoms.ts`
- `src/loadable.ts`
- `src/components/error-boundary.tsx`
- `src/App.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
