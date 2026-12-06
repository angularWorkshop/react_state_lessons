# A Finite State Machine on useReducer

Lesson branch for the EduTec course "State management in React".

## Goal

Model a card payment as a state machine: one status per state, a transition table, guards in the reducer and side effects driven by the current state.

## Requirements

- `CheckoutState` is a discriminated union (`editing`, `submitting`, `failed`, `paid`, `locked`); there are no boolean flags like `isLoading` or `isError`
- `transitions` has a row for every state; `checkoutReducer` looks up `transitions[state.status][event.type]` and returns the same state object for an event the current state does not accept
- `SUBMIT` passes only a valid card (16 digits after removing spaces, a non-empty holder) and stores the normalized card; `CHANGE` with the same value returns the same object
- `RESOLVED` and `REJECTED` are ignored unless `event.attempt` matches the current attempt; the third failure moves to `locked`
- `useCheckout(charge)` starts the request in a `useEffect` while the state is `submitting`, aborts it with `AbortController` when the state leaves `submitting`, starts exactly one request per attempt and always calls the latest `charge`
- `CheckoutForm` renders each state with `switch (state.status)`: the form with `Pay`, the progress line with `Cancel`, the error with `Retry` and `Edit card`, the receipt with `New payment`, and the locked message

## Files to edit

- `src/checkout/checkout-machine.ts`
- `src/checkout/use-checkout.ts`
- `src/components/checkout-form.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
