# useSyncExternalStore 2: Browser APIs as Stores

Lesson branch for the EduTec course "State management in React".

## Goal

Treat the browser as an external store: subscribe to network status, media queries and localStorage with `useSyncExternalStore`, including server rendering and cleanup.

## Requirements

- `useOnlineStatus()` follows the `online` / `offline` events, subscribes once and removes both listeners on unmount; on the server it returns `true`
- `useMediaQuery(query)` follows `change` events of `matchMedia(query)`, resubscribes only when the query changes; on the server it returns `false` without calling `matchMedia`
- `useLocalStorage(key, initialValue)` returns `[value, setValue, remove]`, uses the raw stored string as the snapshot and stores values as JSON
- hooks with the same key stay in sync in one tab; `storage` events from other tabs update the value (`key === null` means the storage was cleared)
- a missing key or broken JSON gives the initial value; an inline object as the initial value does not cause render loops; `setValue` accepts an updater
- on the server `useLocalStorage` returns the initial value

## Files to edit

- `src/browser/use-online-status.ts`
- `src/browser/use-media-query.ts`
- `src/browser/use-local-storage.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
