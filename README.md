# TanStack Query: Dependent Queries and select

Lesson branch for the EduTec course "State management in React".

## Goal

Chain two queries (user, then the members of the user's team) without requests that cannot succeed, and let components subscribe to derived data so they re-render only when it changes.

## Requirements

- `useUserTeamId(userId)` is disabled while `userId` is `null` (`skipToken` or `enabled`) and selects only `teamId`
- `useTeamMembers(teamId, select?)` is keyed by the team and disabled while the team is unknown or `null`
- `selectSortedNames` and `selectActiveCount` are pure selectors; components use them through `select` and do not filter or sort themselves
- nothing is requested before a user is picked (`Pick a user`, no `Loading…`); a user without a team shows `No team`; a failed user shows `Could not load user` and no members request
- two users of one team share the members cache; going back to a user does not refetch
- `ActiveCount` does not re-render when a refetch changes the list but not the number; `MemberList` does not re-render when the names stay the same

## Files to edit

- `src/queries/team-queries.ts`
- `src/components/team-panel.tsx`
- `src/components/active-count.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
