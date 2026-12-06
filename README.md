# Redux Toolkit: createSlice and Typed Hooks

Lesson branch for the EduTec course "State management in React".

## Goal

Write a todos slice, a store factory and typed hooks with Redux Toolkit.

## Requirements

- reducers `todoAdded` (with `prepare`: `nanoid()` id, trimmed text, blank text ignored), `todoToggled`, `todoRenamed`, `todoRemoved`, `allToggled`, `filterChanged`, `completedCleared`
- write reducers in the "mutating" style; a reducer that changes nothing must return the same state object
- slice selectors `selectRemainingCount` and `selectHasCompleted`; `selectVisibleTodos` is built with `createSelector`
- `makeStore(preloadedState?)` creates a new store on every call
- `useAppDispatch` / `useAppSelector` are created with `.withTypes<...>()`

## Files to edit

- `src/features/todos/todos-slice.ts`
- `src/app/store.ts`
- `src/app/hooks.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
