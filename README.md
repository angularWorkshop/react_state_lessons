# Immutability 1: Nested Updates by Hand and with Immer

Lesson branch for the EduTec course "State management in React".

## Goal

Implement the same four updates of a nested kanban board twice, with spread and with Immer's `produce`, keeping structural sharing, and wire them into the UI without mutating state.

## Requirements

- `renameCard`, `toggleChecklistItem`, `moveCard` and `addLabel` exist in `manual.ts` (no Immer) and in `with-immer.ts` (with `produce`)
- only objects on the path to the change are new; untouched columns, cards and items keep their references
- an update that changes nothing (unknown id, same title, existing label, move to the same column) returns the same board
- `App` updates state through these functions with functional updates and stable callbacks, so untouched `ColumnView`s do not re-render

## Files to edit

- `src/board/manual.ts`
- `src/board/with-immer.ts`
- `src/App.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
