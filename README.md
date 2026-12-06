# RTK Query: Tags with Ids and Targeted Invalidation

Lesson branch for the EduTec course "State management in React".

## Goal

Tag every cached row by id so that a mutation refetches only the row it changed and the list, never the whole API.

## Requirements

- `getTasks` provides `{ type: 'Task', id }` for every row plus `{ type: 'Task', id: 'LIST' }`, and still provides `LIST` after an error
- `getTask(id)` provides `{ type: 'Task', id }`
- `addTask` invalidates only `LIST`; `updateTask` invalidates its row and nothing on error; `deleteTask` invalidates its row
- `TaskDetails` shows `Task not found` after a 404, even if older data is still cached
- the rename form trims the title, skips empty titles, clears the input on success and shows `Could not save` on failure

## Files to edit

- `src/services/tasks-api.ts`
- `src/components/task-details.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
