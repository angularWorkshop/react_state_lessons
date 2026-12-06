# useSyncExternalStore 1: Your Own Mini Store

Lesson branch for the EduTec course "State management in React".

## Goal

Build a tiny global store (the core idea behind Zustand and Redux) and connect it to React with `useSyncExternalStore`, including selectors that return objects.

## Requirements

- `createStore(initial)` returns `getState`, `setState` and `subscribe`
- `setState` accepts a partial object or an updater function, merges it into a new state object and keeps the old object when nothing changed
- listeners run after the state is updated; a listener added during a notification is not called for that change; unsubscribing twice is harmless
- `shallowEqual(a, b)` compares objects and arrays one level deep with `Object.is`
- `useStore(store, selector, isEqual = Object.is)` is built on `useSyncExternalStore` and returns the previous reference when `isEqual(previous, next)` is true
- a component re-renders only when its selected value changes, always uses the latest selector and unsubscribes on unmount

## Files to edit

- `src/lib/create-store.ts`
- `src/lib/use-store.ts`
- `src/lib/shallow.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
