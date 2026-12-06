# Redux Toolkit: a Store Factory and renderWithProviders

Lesson branch for the EduTec course "State management in React".

## Goal

Write the test infrastructure for a Redux app: a side-effect-free store factory and a renderWithProviders helper. The course tests use both.

## Requirements

- `makeStore(preloadedState?)` returns a new store on every call and accepts a partial preloaded state
- every store creates its own listener middleware (`.prepend`) and registers the preferences listener on it: one localStorage write per change
- `makeStore` has no global side effects: no `setupListeners`, no window listeners (App does that)
- `renderWithProviders(ui, { preloadedState, store, ...renderOptions })` returns `{ store, ...renderResult }`
- the Provider is added through the `wrapper` option, so `rerender` keeps it; other render options are passed through

## Files to edit

- `src/app/store.ts`
- `src/test-utils/render-with-providers.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
