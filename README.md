# RTK Query: Cache and Tags

Lesson branch for the EduTec course "State management in React".

## Goal

Connect queries and mutations through tags so that every mutation refreshes exactly the data it changed, and handle a failed mutation without refetching anything.

## Requirements

- `tagTypes: ['Note', 'Profile']`; `getNotes` provides `'Note'`, `getProfile` provides `'Profile'`
- `addNote` calls `fakeServer.add`, returns a failure as `{ error: { message } }` instead of throwing and invalidates `'Note'` and `'Profile'` only on success
- `deleteNote` calls `fakeServer.remove` and invalidates only `'Note'`
- `NoteForm` trims the text, ignores an empty draft, disables `Add note` while saving, clears the input only on success and shows the server error in `role="alert"`
- the fake server is in `src/server/fake-server.ts`; do not use `fetch`

## Files to edit

- `src/services/notes-api.ts`
- `src/components/note-form.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
