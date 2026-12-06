# XState v5: invoke, fromPromise and Child Actors

Lesson branch for the EduTec course "State management in React".

## Goal

Build an upload queue where every file is its own spawned actor: the request is an invoked promise actor with cancellation, retries and a timeout are delayed transitions.

## Requirements

- `uploadMachine` invokes the `uploadFile` promise actor (`fromPromise`) in `uploading` with `{ file, attempt }`; `onDone` leads to the final `done` state, `onError` to `waiting` while attempts remain, otherwise to `failed`
- `after` handles the retry delay (`RETRY_DELAY_MS`) and the timeout (`UPLOAD_TIMEOUT_MS`, error `Timed out`); leaving `uploading` aborts the request and its late answer is ignored
- `CANCEL` from `uploading` or `waiting` leads to the final `cancelled` state; `RETRY` from `failed` starts again from attempt 1
- `uploadsMachine` spawns one `upload` child per new file inside `assign` (id `upload-<file id>`) and skips duplicates; `REMOVE` stops the child with `stopChild`; `CLEAR_FINISHED` drops done and cancelled uploads
- events that change nothing (known files, unknown id, nothing finished) keep the same snapshot
- `UploadItem` subscribes to its own child with `useSelector` and shows its status with `Cancel`, `Retry` and `Remove` buttons; no `setTimeout` in the machines

## Files to edit

- `src/machines/upload-machine.ts`
- `src/machines/uploads-machine.ts`
- `src/components/upload-item.tsx`
- `src/components/upload-panel.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
