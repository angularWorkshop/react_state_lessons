# Redux Toolkit: a Logging Middleware and Undo/Redo

Completed solution for the EduTec course "State management in React".

## Goal

Write a typed logging middleware and an undo/redo history (past/present/future) around the shapes slice.

## Requirements

- `undoable(reducer, { limit, ignore })` keeps `{ past, present, future }`; `undo`, `redo` and `historyCleared` move or drop snapshots
- no-op actions and undo/redo with nothing to do return the same state object; ignored actions change only `present`
- the history keeps at most `limit` steps, a new change clears the future
- `createLoggerMiddleware(log)` is a `Middleware<{}, RootState>`: it skips non-actions (`isAction`), logs `{ type, changed }` after the reducers and returns the result of `next`
- `makeStore({ preloadedState, log })` adds the logger with `.concat()`
- `HistoryControls`: Undo / Redo / Clear history buttons, `History: N back, M forward`, Ctrl+Z and Ctrl+Shift+Z

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
