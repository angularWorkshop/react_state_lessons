# Actions: useOptimistic

Lesson branch for the EduTec course "State management in React".

## Goal

Show sent messages and likes instantly with React 19 `useOptimistic` and let React roll them back when the server fails.

## Requirements

- the chat form uses `action={...}` (React 19 form actions), not `onSubmit`; the text is trimmed, empty messages are not sent
- `useOptimistic` adds a pending message with the `Sending…` label right after submit; pending messages have no like button
- pending messages get unique keys, so two identical texts sent in a row do not collide
- after the server confirms, the message stays without `Sending…`; if the server fails, it disappears and `Could not send "<text>": <reason>` is shown in a `role="alert"` block
- when one of two parallel messages fails, only that one disappears; the error is cleared by the next successful message
- `LikeButton` updates `aria-pressed` and the counter at once, computes the next value from the optimistic state and calls the optimistic setter inside `startTransition`
- a failed like rolls back and shows `Could not save the like`

## Files to edit

- `src/components/chat.tsx`
- `src/components/like-button.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
