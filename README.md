# Context Selectors: Subscribe to a Slice of Context State

Lesson branch for the EduTec course "State management in React".

## Goal

Put a stable store into React context instead of the state itself, and let every component subscribe only to the slice it renders through `useSyncExternalStore`.

## Requirements

- `createContextStore(name)` returns `Provider`, `useStoreApi` and `useStoreSelector`
- `Provider` creates the store once from `initialState` and passes the store (not the state) through context; a new `initialState` on re-render does not recreate the store
- `useStoreSelector(selector, isEqual)` is built on `useSyncExternalStore` and returns the previous value while `isEqual` says nothing changed
- hooks throw `Checkout store is missing: wrap the tree in <CheckoutProvider>` outside the provider
- `useCheckoutActions()` returns a stable `{ setField, applyPromo, reset }`; `reset` restores the provider's `initialState`
- `selectIsValid` and `selectTotal` are pure selectors; promo codes are trimmed and case-insensitive
- typing in one field re-renders only that field; `Summary` re-renders only when `{ total, isValid }` changes

## Files to edit

- `src/lib/context-store.tsx`
- `src/checkout/checkout-store.ts`
- `src/checkout/checkout-form.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
