# Zustand: Selectors and useShallow

Lesson branch for the EduTec course "State management in React".

## Goal

Finish a task store and make every component subscribe only to the data it renders.

## Requirements

- `clearDone` removes finished tasks and does not notify subscribers when nothing is done
- the pure selector `selectVisibleTasks(state)` applies the filter and a trimmed, case-insensitive query, and returns `state.tasks` itself when nothing is filtered out
- `FilterBar` selects only `filter`, `query` and their setters and does not re-render when tasks change
- `TaskStats` selects `{ total, done }` through `useShallow` and does not re-render on filter, search or rename
- `TaskList` subscribes to `selectVisibleTasks` through `useShallow`: no update loop, no re-render when the visible tasks stay the same
- no component calls `useTaskStore()` without a selector

## Files to edit

- `src/store/task-store.ts`
- `src/components/filter-bar.tsx`
- `src/components/task-stats.tsx`
- `src/components/task-list.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
