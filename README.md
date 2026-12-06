# Snapshots 2: Batching and Update Order

Lesson branch for the EduTec course "State management in React".

## Goal

Model React's update queue, save a checklist asynchronously with a single commit per step, and focus a freshly added row with flushSync.

## Requirements

- implement `processQueue(base, queue)`: updater functions run in order, a plain value replaces everything queued before it
- `Add item` adds an empty row and focuses its input (use `flushSync`)
- `Clear done` removes checked rows in one commit
- `Save` shows `Saving…`, then `Saved N items` where N is the number of items that were sent; the result lands in exactly one commit
- edits made while saving keep the `Unsaved changes` marker; a failed save shows `Save failed: <reason>`

## Files to edit

- `src/lib/update-queue.ts`
- `src/hooks/use-checklist.ts`
- `src/components/checklist.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
