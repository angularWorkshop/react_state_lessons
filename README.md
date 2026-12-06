# Context 1: Split State and Actions

Lesson branch for the EduTec course "State management in React".

## Goal

Build a cart on `useReducer` + Context where components that only dispatch never re-render on cart changes and every context value is stable.

## Requirements

- `cartReducer` handles `added`, `quantityChanged`, `removed`, `cleared` without mutation and returns the same state object when nothing changes
- `selectCartTotals(state)` returns `{ count, total }`, summing prices in whole cents
- `CartProvider` exposes two contexts: one with the state, one with a memoized actions object (`add`, `setQuantity`, `remove`, `clear`)
- `useCart()` and `useCartActions()` throw a clear error outside `<CartProvider>`
- `ProductList` (actions only) does not re-render when the cart changes; memoized consumers do not re-render when the provider re-renders from above
- `CartProvider` accepts `initialItems`; two providers are independent

## Files to edit

- `src/cart/cart-reducer.ts`
- `src/cart/cart-totals.ts`
- `src/cart/cart-context.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
