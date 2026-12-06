# Capstone 3: Client State, Forms and Optimistic UI

Lesson branch for the EduTec course "State management in React".

## Goal

Give every kind of state its own home: issues in the TanStack Query cache, selection and drafts in a Zustand store, the edit form in React Hook Form with Zod, and writes as optimistic mutations with rollback.

## Requirements

- `useUiStore` keeps `selectedIds`, `editingId` and `drafts`; no-op calls notify nobody; `forgetIssues(ids)` drops ids from the selection, the drafts and the open editor; only `drafts` are persisted to `sessionStorage` under `issue-drafts`
- `useSelectedAmong(ids)` returns only selected ids that exist in the list, through `useShallow`
- `issueSchema` trims the title (3–80 characters), lowercases the assignee, turns an empty assignee into `null` and reports `Enter a valid email`
- `IssueEditor` uses `zodResolver(issueSchema)`, starts from the stored draft, writes every change to the store (values equal to the server's are not a draft), `Close` keeps the draft and `Discard changes` drops it
- `useUpdateIssue` cancels running list queries, updates the row at once, rolls back only that row on error (the draft stays), writes the saved issue to the cache and closes the editor only if it still shows that issue
- `useDeleteIssues` hides rows at once, puts them back in place on error (still selected) and calls `forgetIssues` after success

## Files to edit

- `src/state/ui-store.ts`
- `src/forms/issue-schema.ts`
- `src/components/issue-editor.tsx`
- `src/queries/issue-mutations.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
