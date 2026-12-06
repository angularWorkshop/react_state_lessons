# XState v5: Machine, Context and Guards

Lesson branch for the EduTec course "State management in React".

## Goal

Build a music player as an XState machine with nested states, context updated through assign and named guards, test it without React and drive the UI with useMachine.

## Requirements

- `playerMachine` is created with `setup({ types, guards, actions }).createMachine(...)`; its context comes from `input` (`tracks`, optional `volume`)
- states: `stopped` and `active` with nested `playing` and `paused`; `STOP`, `NEXT`, `PREV` and `SELECT` are handled once on `active`
- guards: `PLAY` needs tracks, `NEXT`/`PREV` stop at the edges, `SELECT` accepts only an integer index inside the playlist, `VOLUME` ignores non-finite values
- `ENDED` plays the next track, starts over when repeat is on, otherwise stops and rewinds to the first track
- volume is rounded and clamped to 0–100; a positive volume unmutes; mute and repeat work in every state
- `Player` uses `useMachine` and `snapshot.can(...)` to disable buttons; `Playlist` marks the current track with `aria-current` and plays a track on click

## Files to edit

- `src/machines/player-machine.ts`
- `src/components/player.tsx`
- `src/components/playlist.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
