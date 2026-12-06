# Context 2: Fix the Re-render Storm

Lesson branch for the EduTec course "State management in React".

## Goal

A team directory works, but almost every update re-renders the whole page. Find the context mistakes behind it and fix them without changing the components.

## Requirements

- keep the exported hooks `useTheme`, `useSession`, `useUnreadCount`, `useInboxActions`, `useSearch` and their return types
- typing in `Search members` re-renders only `SearchBox` and `MemberList`
- a new message re-renders `NotificationBell`, but not `ThemeToggle`, `UserBadge` or `InboxSimulator`
- a theme switch does not re-render `UserBadge`, `NotificationBell` or `SearchBox`; the footer shows the current theme
- re-rendering `AppStateProvider` from above does not re-render memoized consumers; context values and inbox actions keep their identity
- the hooks throw `<hook> must be used inside <AppStateProvider>` outside the provider

## Files to edit

- `src/state/app-state.tsx`
- `src/state/search.tsx`
- `src/App.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
