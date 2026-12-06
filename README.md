# Zustand: devtools and immer

Lesson branch for the EduTec course "State management in React".

## Goal

Build a kanban board store with nested state: Immer for readable updates, Redux DevTools with a named entry for every action, and columns that re-render only when their own cards change.

## Requirements

- the store is `create<BoardState>()(devtools(immer(...), { name: 'Kanban board' }))`
- every action that changes the board makes exactly one `set` named `board/<actionName>`; actions with nothing to change do not call `set`
- `addCard`, `renameCard`, `moveCard` (clamped index, also inside one column), `removeCard` and `clearColumn` mutate the Immer draft
- untouched columns and cards keep their object identity; the previous state is never mutated
- `selectColumnCards(columnId)` and `selectCardCount` are pure selectors
- `Column` subscribes through `useShallow` and does not re-render when another column changes

## Files to edit

- `src/store/board-store.ts`
- `src/store/board-selectors.ts`
- `src/components/column.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
