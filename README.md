# Where to Store 2: Lifting State and Colocation

Lesson branch for the EduTec course "State management in React".

## Goal

Split a registration page where all state lives in App: move state down to the component that uses it and lift only what siblings share.

## Requirements

- `App` has no state: it renders `RegistrationForm` and `SessionList` side by side
- `CouponField` owns the draft text and the `Unknown coupon` error; it reports only a valid, trimmed, upper-cased code through `onApply`
- `RegistrationForm` owns the contact fields, ticket type, attendees and the applied coupon, and passes them to `PriceSummary`
- typing in the form never re-renders `SessionList`; typing a coupon draft never re-renders `PriceSummary`
- invalid attendees (not an integer from 1 to 10) show `Total: —`, `Choose 1 to 10 attendees` and disable `Register`

## Files to edit

- `src/App.tsx`
- `src/components/registration-form.tsx`
- `src/components/coupon-field.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
