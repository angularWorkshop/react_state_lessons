# RTK Query: Pessimistic Updates and upsertQueryData

Lesson branch for the EduTec course "State management in React".

## Goal

Write the server's answer into the cache after a save instead of refetching: update the cached list with updateQueryData and create or replace the details entry with upsertQueryData.

## Requirements

- `updateContact` and `createContact` wait for `queryFulfilled` and change the cache only with the returned contact
- the list `getContacts` is patched with `updateQueryData` (replace or append); the details entry `getContact(id)` is written with `upsertQueryData`
- no tags and no refetches: saving and creating make no GET requests
- a failed save leaves the cache untouched; the form keeps the typed values and shows the server `message` or `Could not save`
- buttons read `Saving…` / `Creating…` and are disabled while the request is in flight

## Files to edit

- `src/services/contacts-api.ts`
- `src/components/contact-forms.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
