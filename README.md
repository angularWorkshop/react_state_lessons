# Snapshots 1: Stale Closures and Functional Updates

Lesson branch for the EduTec course "State management in React".

## Goal

Fix a counter, a stopwatch and an autosave hook that read state from an old render inside timers.

## Requirements

- `+3` adds three, and every `+1 in 1s` click is counted even when several timeouts are pending
- pending timeouts are cleared when `CounterButtons` unmounts
- `Stopwatch` ticks every 100 ms, `Start` cannot create a second interval, `Stop` and `Reset` really stop it
- `Reset` clears the elapsed time and the laps; unmounting clears the interval
- `useInterval(callback, delay)` always calls the callback from the latest render, does not restart when the callback changes, pauses on `null` and restarts when `delay` changes

## Files to edit

- `src/components/counter-buttons.tsx`
- `src/components/stopwatch.tsx`
- `src/hooks/use-interval.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
