# Capstone 1: One Cart on Zustand, Redux Toolkit and Jotai

Lesson branch for the EduTec course "State management in React".

## Goal

Implement the same cart with a promo code three times, once per library, behind one set of hooks, and pass one shared test suite with all three.

## Requirements

- every adapter implements `CartAdapter` from `src/cart/contract.tsx`: `CartProvider`, `useCartIds`, `useCartLine`, `useCartSummary`, `usePromo`, `useCartActions`
- every `CartProvider` creates its own store (Zustand `createStore`, RTK `configureStore`, Jotai `createStore` + `Provider`) and seeds it from `initialLines`
- `add` merges lines and stops at `MAX_QTY`; `setQty` floors, clamps, removes the line at 0 and ignores `NaN`; `remove` ignores unknown ids; `clear` also drops the promo
- `applyPromo` normalizes the code, keeps the applied code when the new one is rejected and stores the error; the discount is derived from the current subtotal
- `useCartActions()` returns the same object on every render; calls that change nothing re-render nobody
- a quantity change re-renders only that row and the summary; a promo error re-renders only promo subscribers; a new line re-renders the id list but not the other rows

## Files to edit

- `src/adapters/zustand-cart.tsx`
- `src/adapters/redux-cart.tsx`
- `src/adapters/jotai-cart.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
