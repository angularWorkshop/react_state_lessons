# Actions: useActionState Submit Flow

Lesson branch for the EduTec course "State management in React".

## Goal

Build a sign-up form on React 19 actions: the server validates, the form shows field errors, keeps what the user typed, resets after success and cannot be submitted twice.

## Requirements

- `signupAction(prevState, formData)` trims name and email, calls `accountsApi.createAccount` and returns the next `SignupState`; the password is never put into the state
- server field errors are shown next to the fields, with `aria-invalid` and `aria-describedby`
- after an error the name and the email stay in the inputs (`defaultValue` from the action state), the password is cleared
- a failed request shows `Could not reach the server. Try again.` in a `role="alert"` block
- while the action is pending the form has `aria-busy="true"` and shows `Checking your data…` (`isPending` from `useActionState`)
- `SubmitButton` reads `useFormStatus()`: `Creating account…` and disabled while pending, so a second click sends nothing
- after success the form shows `Account created for <email>` and every field is empty
- the form uses `action={formAction}`, no `onSubmit` and no `useState`

## Files to edit

- `src/actions/signup-action.ts`
- `src/components/signup-form.tsx`
- `src/components/submit-button.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
