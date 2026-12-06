# Redux Toolkit: Sorted Entity Adapter and Its Selectors (find and fix)

Lesson branch for the EduTec course "State management in React".

## Goal

A support queue keeps tickets in a sorted entity adapter. It looks right at first, but the order and the data after server updates are broken. Find and fix the bugs.

## Requirements

- tickets are sorted by priority (3 first), then by `createdAt` (older first), then by id
- raising a priority re-sorts the list; priority stops at 3
- `ticketsRefreshed` replaces the whole collection with the server list
- `ticketReplaced` replaces a ticket completely: fields missing in the new version disappear
- `selectVisibleTickets` follows the adapter's sorted order and the status filter

## Files to edit

- `src/features/tickets/tickets-slice.ts`
- `src/features/tickets/tickets-selectors.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
