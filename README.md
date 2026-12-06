# Redux Toolkit: Autosave with the Listener Middleware

Lesson branch for the EduTec course "State management in React".

## Goal

Save a document to a fake API every time its title or body changes, using createListenerMiddleware, and show the save status.

## Requirements

- `makeStore({ api, preloadedState })` creates its own listener middleware (`extra: { api }`) and adds it with `.prepend()`
- the autosave listener uses a `predicate`: it runs when `editor.revision` changes or on `saveRetried`, and never on other actions
- the effect calls `cancelActiveListeners()`, dispatches `saveStarted`, saves `{ title, body }` through `listenerApi.pause(api.saveDocument(draft, listenerApi.signal))` and dispatches `saveSucceeded({ revision, savedAt })` or `saveFailed(message)`
- a newer edit aborts the previous save; its late response and its cancellation are not reported
- `SaveStatus` shows `No changes`, `Saving…`, `Saved` or `Save failed: <message>` with a `Retry` button in an element with `role="status"`

## Files to edit

- `src/features/autosave/autosave-slice.ts`
- `src/features/autosave/autosave-listener.ts`
- `src/features/autosave/save-status.tsx`
- `src/app/store.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
