# Reducer 1: Actions as a Discriminated Union

Lesson branch for the EduTec course "State management in React".

## Goal

Type playlist actions as a discriminated union, handle every action with its edge cases in a pure reducer, and make the compiler (and the runtime) complain about unknown actions.

## Requirements

- `PlaylistAction` is a union of seven action types without optional fields
- `playlistReducer` handles `added`, `removed`, `moved`, `played`, `paused`, `skipped` and `repeatToggled`; no-op actions return the same state object
- the `default` branch calls `assertNever(action)`, which throws `Unknown action: <type>`
- `selectCurrentTrack` and `selectTotalDuration` are pure selectors
- the UI generates track ids in the event handler, never in the reducer, and disables `Add track` for invalid input

## Files to edit

- `src/playlist/types.ts`
- `src/playlist/reducer.ts`
- `src/components/playlist.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
