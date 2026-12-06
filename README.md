# Redux Toolkit: Parametric Selectors and Selector Factories

Lesson branch for the EduTec course "State management in React".

## Goal

Give every board column its own memoized selectors, so a change in one project re-renders only that column.

## Requirements

- `selectTaskById(state, id)` returns the task from the state or `undefined`
- `selectTasksByProject(state, projectId)` is a memoized parametric selector built with `createSelector`
- `makeSelectProjectTasks()` returns a new selector on every call; each instance keeps its array while other projects change
- `makeSelectProjectStats()` returns `{ total, done, hoursLeft }` and keeps the same object while the project's tasks stay the same
- `ProjectColumn` creates its selectors once with `useMemo(makeSelect…, [])`
- a change in one project re-renders only its column; `ui` actions re-render no column

## Files to edit

- `src/features/tasks/task-selectors.ts`
- `src/features/tasks/project-column.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
