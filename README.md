# Capstone 2: Data Layer with TanStack Query and the URL

Lesson branch for the EduTec course "State management in React".

## Goal

Build an issue table whose filters, sorting and page live in the URL and whose data comes from TanStack Query, keyed by the parsed URL params.

## Requirements

- `parseIssueParams` falls back to the default field by field (`status=zzz`, `page=abc`, `page=0`), trims `q`; `serializeIssueParams` leaves defaults out, uses a fixed key order and keeps foreign params
- `useIssueParams()` keeps no copy in React state, rewrites broken links with `replaceState`, pushes one history entry per user action and resets the page when a filter, the sort or the search changes
- `issueListQuery(params)` uses `issueKeys.list(params)` built from parsed params, `staleTime: 30_000` and passes the params to `issuesApi.list`
- `useIssueList(params)` uses `placeholderData: keepPreviousData` and prefetches the next page only from real data, never past the last page
- while a page loads the old rows stay, the table has `aria-busy="true"`, `Loading page N…` is shown and both pager buttons are disabled
- Back / Forward restore the screen from the cache without a request; errors show `Could not load issues` with `Retry`; an empty result shows `No issues match the filters` with `Reset filters`

## Files to edit

- `src/url/issue-params.ts`
- `src/url/use-issue-params.ts`
- `src/queries/issue-queries.ts`
- `src/components/issue-table.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
