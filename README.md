# RTK Query: transformResponse and selectFromResult

Lesson branch for the EduTec course "State management in React".

## Goal

Turn a raw snake_case API response into UI-ready data in one place and let components subscribe only to the slice of a query result they render.

## Requirements

- `toMembers` (the `transformResponse` of `getMembers`) unwraps `data`, renames fields to `{ id, name, role, active }`, trims names, drops rows with `deleted_at` and sorts by name
- `toApiError` (the `transformErrorResponse`) returns `{ status, message }`: the body's `error.message`, else `Request failed (<status>)`, and `{ status: 'network', message: 'Network error' }` for a dropped connection
- `MemberBadge` uses `selectFromResult` and re-renders only when its own member changes
- `RoleList` builds a per-instance memoized selector (`createSelector` in `useMemo`) and does not re-render on refetches or edits outside its role
- empty roles render `No <role>s`

## Files to edit

- `src/services/team-api.ts`
- `src/components/member-badge.tsx`
- `src/components/role-list.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
