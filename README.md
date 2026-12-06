# Redux Toolkit: Debounce and Cancellation with take and condition

Lesson branch for the EduTec course "State management in React".

## Goal

Build a debounced search and a delete-with-undo flow with listener effects: cancelActiveListeners, delay, take and condition.

## Requirements

- search runs 300 ms after the last `queryChanged`, with the trimmed query and `listenerApi.signal`; a newer query or `searchCancelled` aborts the wait and the request
- an empty query clears the results at once and starts no request; a cancelled run dispatches nothing
- `noteDeleted` hides the note; the API is called only if no `deleteUndone` for that note arrives within 5 seconds (`listenerApi.take` with a timeout)
- offline, the delete waits for `connectionChanged(true)` with `listenerApi.condition`; undo still works while waiting
- every note has its own undo window; a repeated delete of a pending note is ignored; a failed delete restores the note and stores `deleteError`
- no `setTimeout` in the listeners: time goes through `delay` and the `take` timeout

## Files to edit

- `src/features/notes/notes-listeners.ts`
- `src/features/notes/notes-slice.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
