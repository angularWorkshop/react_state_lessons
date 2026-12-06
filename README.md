# TanStack Query: Invalidation and setQueryData

Lesson branch for the EduTec course "State management in React".

## Goal

Write the mutations of an issue tracker so that after a change the cache shows server truth with the fewest requests: the response goes straight into the card, lists are invalidated by key prefix.

## Requirements

- `useCreateIssue` posts the trimmed title and invalidates `issueKeys.lists()`; the mutation stays pending until the lists are refetched
- an empty or whitespace-only title is never sent; `Add issue` is disabled and shows `Adding…` while pending, a double click sends one request
- on success the input is cleared; on error `Could not create issue` is shown, the text stays and nothing is refetched
- `useUpdateIssue` puts the server response into `issueKeys.detail(id)` with `setQueryData` (no GET for the card) and invalidates `issueKeys.lists()`
- the card shows the title as normalized by the server; `Close issue` moves the issue to the closed list; on error `Could not save` is shown and the cached card stays
- mutations never invalidate `issueKeys.all`

## Files to edit

- `src/hooks/use-issue-mutations.ts`
- `src/components/new-issue-form.tsx`
- `src/components/issue-details.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
