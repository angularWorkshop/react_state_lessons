# Reset 1: Resetting with key and Position in the Tree

Lesson branch for the EduTec course "State management in React".

## Goal

Reset local state on purpose with `key` and stop losing it by accident when the tree changes shape.

## Requirements

- switching contacts resets the chat draft and the unsaved nickname; clicking the selected contact or saving a nickname does not
- sent messages live in `Messenger` per contact and survive switching back and forth
- the note in `NotesField` survives toggling `Compact layout` and `Show tips`
- `Reset notes` clears the note by changing its `key`
- the `Display name` input is not re-created while typing (no component declared inside another component)

## Files to edit

- `src/components/messenger.tsx`
- `src/components/chat-panel.tsx`
- `src/components/settings-panel.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
