# TanStack Query: Optimistic Updates with Rollback

Lesson branch for the EduTec course "State management in React".

## Goal

Make toggling a todo instant through the cache and keep it correct when requests fail, refetches are in flight and several toggles run at once.

## Requirements

- `useToggleTodo` has `mutationKey: todoMutationKeys.toggle`; `onMutate` cancels list queries, snapshots the changed item and updates the cached list immutably
- `onError` rolls back only the changed item, so a failing toggle does not erase the optimistic change of another toggle
- `onSettled` invalidates the list only when it is the last running toggle (`isMutating(...) === 1`)
- each item has its own mutation: while it is pending the checkbox is disabled and `<li aria-busy="true">`; on error the item shows `role="alert"` `Could not update "<title>"`
- the list shows `Saving: N` while N toggles are running (`useIsMutating`)
- a refetch that was in flight before the click cannot bring the old value back

## Files to edit

- `src/hooks/use-toggle-todo.ts`
- `src/components/todo-item.tsx`
- `src/components/todo-list.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
