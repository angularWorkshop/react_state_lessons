# Redux Toolkit: createSelector and Memoization (find and fix)

Lesson branch for the EduTec course "State management in React".

## Goal

The shop shows correct data, but its selectors and components recompute and re-render after unrelated actions. Find and fix the memoization bugs.

## Requirements

- `selectVisibleProducts` keeps the same array and does not rerun its result function when only the cart changes
- `selectCategories` returns the same array until the products change
- `selectCartLines` and `selectCartTotal` are not recomputed when the search, the category or the sort order changes
- cart selectors are still recomputed when a quantity changes
- `CartSummary` does not re-render on search changes and still updates when the cart changes
- the state is never mutated, sorting by price leaves `state.catalog.products` in its original order

## Files to edit

- `src/features/catalog/catalog-selectors.ts`
- `src/features/cart/cart-selectors.ts`
- `src/features/cart/cart-summary.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
