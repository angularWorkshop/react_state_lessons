# Redux Toolkit: Find and Fix Bugs in Slices and Selectors

Lesson branch for the EduTec course "State management in React".

## Goal

The shop looks fine, but its slices and selectors hide several real Redux bugs. Use the failing tests to find and fix every one of them.

## Requirements

- sorting the catalog never changes the order of products stored in the state
- `selectVisibleProducts` returns the same array for the same state; `ProductList` does not re-render when only the cart changes
- `filtersReset` restores every filter field (query, category, sort) and keeps the products
- `itemRemoved` removes the line and resets the status to `idle` without errors
- a failed `placeOrder` stores the server message in `cart.error` and keeps the items
- do not change the tests, the components or the store

## Files to edit

- `src/features/catalog/catalog-slice.ts`
- `src/features/catalog/catalog-selectors.ts`
- `src/features/cart/cart-slice.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
