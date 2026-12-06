# RTK Query: Optimistic Updates and Rollback

Lesson branch for the EduTec course "State management in React".

## Goal

Update a shopping list in the cache before the server answers and roll back exactly that change when the request fails.

## Requirements

- `toggleItem` and `deleteItem` patch `getItems(listId)` with `api.util.updateQueryData` inside `onQueryStarted`
- on failure the patch is undone with `patchResult.undo()`; other optimistic changes made meanwhile survive
- a deleted item that fails to delete comes back at its old position
- no mutation uses `invalidatesTags`: a successful mutation does not refetch the list
- `ShoppingList` shows `Could not update <name>` or `Could not delete <name>` in `role="alert"`

## Files to edit

- `src/services/shopping-api.ts`
- `src/components/shopping-list.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
