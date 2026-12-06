# Zustand: Store, Actions, get and set

Lesson branch for the EduTec course "State management in React".

## Goal

Build a music player store with Zustand: state and actions in one place, partial updates through `set`, fresh state through `get`, and two components wired to it.

## Requirements

- `addTrack` trims the title and ignores empty titles and case-insensitive duplicates; `addTracks` adds a batch through `addTrack` with unique ids
- `play` ignores unknown ids; `next` and `prev` wrap around and start from the first / last track when nothing is playing
- `removeTrack` moves playback to the track that took the removed one's place, then to the new last track, then to `null`
- `setVolume` clamps to 0..100, rounds, unmutes on values above 0 and does not touch other fields
- actions that change nothing do not notify subscribers
- `reset` restores the initial data and keeps the actions working
- `NowPlaying` and `Playlist` read the store with one selector per value and call the actions

## Files to edit

- `src/store/player-store.ts`
- `src/components/now-playing.tsx`
- `src/components/playlist.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
