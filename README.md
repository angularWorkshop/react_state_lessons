# Zustand: Slices

Lesson branch for the EduTec course "State management in React".

## Goal

Split one Zustand store into typed slices that update and read each other, and use the store from a plain API client.

## Requirements

- `createSessionSlice` and `createCartSlice` are typed with `StateCreator<AppState, [], [], Slice>` and combined in `useAppStore` with spread
- `login` trims the name, ignores empty names, builds `token-<name-in-kebab-case>` and empties the cart when a different user signs in
- `logout` clears the session and the cart
- `addToCart` is ignored while signed out, counts repeated products in `qty` and never mutates old items
- `removeFromCart` and `clearCart` do not notify subscribers when there is nothing to change; `selectCartCount` sums `qty`
- `authHeaders`, `handleUnauthorized` and `apiFetch` in `src/api/client.ts` read the store with `getState()` at call time; `apiFetch` logs out and throws `Unauthorized` on 401

## Files to edit

- `src/store/session-slice.ts`
- `src/store/cart-slice.ts`
- `src/store/app-store.ts`
- `src/api/client.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
