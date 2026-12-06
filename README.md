# Redux Toolkit: prepare, extraReducers and Linked Slices

Lesson branch for the EduTec course "State management in React".

## Goal

Connect three slices of an expense tracker: one action is handled by several slices, and a global reset clears everything at once.

## Requirements

- `expenseAdded` uses `prepare` to create the id (`nanoid`), trim the title and stamp `createdAt` as an ISO string; the reducer ignores blank titles and non-positive amounts
- `categoryAdded` trims the name and skips blank and duplicate names (case-insensitive)
- `categoryRemoved` with an unknown id keeps the same state object
- expenses and filters handle `categoryRemoved` in `extraReducers` via `builder.addCase`
- all three slices handle `appReset` from `src/app/actions.ts` and return their initial state

## Files to edit

- `src/features/expenses/expenses-slice.ts`
- `src/features/categories/categories-slice.ts`
- `src/features/filters/filters-slice.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
