# Zustand: A Store per Component Instance and Resetting Stores in Tests

Lesson branch for the EduTec course "State management in React".

## Goal

Give every checklist on the page its own Zustand store through `createStore` and React context, and write the test helpers the course tests rely on.

## Requirements

- `createChecklistStore(initialTitles)` uses `createStore` from `zustand/vanilla` and returns an independent store with its own ids and its own `getInitialState()`
- `ChecklistProvider` creates the store once per mount (or uses `store` from props); a new `key` gives a fresh store
- `useChecklist(selector)` subscribes through `useStore(store, selector)` and throws `useChecklist must be used inside <ChecklistProvider>` outside a provider
- `renderWithChecklist(ui, { initialItems?, store? })` renders inside a provider and returns the store that drives the tree; every call gets a fresh store
- `resetGlobalStores()` brings the global `useUiStore` back to its initial state with working actions

## Files to edit

- `src/store/checklist-store.ts`
- `src/store/checklist-context.tsx`
- `src/test-utils.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
