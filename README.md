# Zustand: The Store Outside React

Lesson branch for the EduTec course "State management in React".

## Goal

Drive a Zustand store from plain TypeScript: actions over getState/setState, keyboard shortcuts, an analytics module built on subscribe, and a cursor badge that updates the DOM without re-rendering.

## Requirements

- `setTool`, `zoomIn`, `zoomOut`, `resetZoom`, `moveCursor` in `editor-actions.ts` use `getState`/`setState`, clamp the zoom to 0.25..4, round the cursor and skip `setState` when nothing changes
- `installHotkeys()` maps `+`/`=`, `-`, `0`, `v`, `b`, `e` to the actions, prevents the default action, ignores inputs, textareas, selects, contenteditable and Ctrl/Meta/Alt combinations, and returns a cleanup
- `startAnalytics(track)` reports `tool_changed` and `zoom_changed` with `{ from, to }`, ignores cursor moves and returns an unsubscribe function
- `CursorBadge` writes the cursor into a ref through `useEditorStore.subscribe`, never re-renders and unsubscribes on unmount
- no hook calls in `editor-actions.ts`, `hotkeys.ts`, `analytics.ts` and `cursor-badge.tsx`

## Files to edit

- `src/store/editor-actions.ts`
- `src/lib/hotkeys.ts`
- `src/lib/analytics.ts`
- `src/components/cursor-badge.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
