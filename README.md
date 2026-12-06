# Jotai: Writable Derived Atoms and Lenses

Lesson branch for the EduTec course "State management in React".

## Goal

Edit a nested profile object through read-write derived atoms focused on single fields, with reset and dirty tracking.

## Requirements

- `profileAtom` is created with `atomWithReset`; it is the only stored value
- `lensAtom(view, update)` returns a read-write atom for one part of the profile: it accepts a value, an updater function or `RESET`, never mutates the profile and does nothing when the value is unchanged
- `firstNameAtom`, `lastNameAtom`, `emailAtom`, `cityAtom` are lenses; `zipAtom` keeps digits only (max 5) before writing
- `fullNameAtom` joins first and last name on read and splits a string on write
- `isDirtyAtom` compares values with the initial profile, not references
- `ProfileForm` reads no atoms itself: typing in one field does not re-render the others; `Reset form` uses `useResetAtom` and is disabled for a clean form

## Files to edit

- `src/profile-atoms.ts`
- `src/components/profile-form.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
