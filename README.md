# Tab Sync: storage Events, BroadcastChannel and Form Drafts

Lesson branch for the EduTec course "State management in React".

## Goal

Build a form draft that survives a reload, follows edits from other tabs through the `storage` event, asks the user on a conflict, and shows which other tabs are open through `BroadcastChannel`.

## Requirements

- `parseDraft` reads schema version 2, migrates version 1 (`text` becomes `body`) and returns null for broken JSON, wrong types or unknown versions
- `useDraft(key, delay)` restores the draft on mount, saves it once after a pause, removes the key for an empty form and saves immediately on `pagehide`
- submit and discard clear the draft; a pending save must not bring it back
- a `storage` event for the draft key is applied silently when there are no local edits; with local edits it becomes a conflict, autosave pauses until the user picks `Load their version` or `Keep mine`
- a removal in another tab (or `localStorage.clear()`) is never a conflict
- `openChannel` uses a replaceable factory (`setChannelFactory`); the default wraps `BroadcastChannel`, ignores posts after close and falls back to a no-op channel
- `useTabPresence(channel, tabId)` implements hello / here / bye, counts each other tab once, ignores its own and malformed messages, says bye before closing

## Files to edit

- `src/drafts/draft-schema.ts`
- `src/drafts/use-draft.ts`
- `src/sync/channel.ts`
- `src/sync/use-tab-presence.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
