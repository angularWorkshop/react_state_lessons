# Reducer 2: Find and Fix the Bugs in a Reducer

Lesson branch for the EduTec course "State management in React".

## Goal

The cart looks fine in a quick manual test, but users report strange totals and quantities. Find and fix the bugs in the reducer and the selectors.

## Requirements

- the reducer never mutates the previous state, so it behaves the same under `StrictMode`
- `cleared` returns an empty cart every time
- actions that change nothing return the same state object
- every action of `CartAction` is handled; an unknown action throws `Unknown action: <type>`
- `selectCartTotal` is always in sync with both the items and the coupon

## Files to edit

- `src/cart/reducer.ts`
- `src/cart/selectors.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
