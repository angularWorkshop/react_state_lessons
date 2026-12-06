# Jotai: atomWithStorage, Provider and useHydrateAtoms

Lesson branch for the EduTec course "State management in React".

## Goal

Keep user settings in atoms that survive a reload and sync between tabs, and give every note editor its own store hydrated from props.

## Requirements

- `themeAtom` and `fontSizeAtom` use `atomWithStorage` with keys `settings:theme` and `settings:font-size` and `{ getOnInit: true }`
- invalid saved values (wrong type, broken JSON, font size outside 12–24) fall back to defaults, both on read and in the `storage` event from another tab
- `changeFontSizeAtom` keeps the size within 12–24; `resetSettingsAtom` writes `RESET` to both atoms, which removes the keys
- `App` uses the `store` from props or creates one with `createStore()` once
- `NoteEditor` renders its own `Provider`, hydrates `noteTextAtom` from `initialText` with `useHydrateAtoms` (once per store) and reads the theme and the font size from the app store

## Files to edit

- `src/settings-atoms.ts`
- `src/components/note-editor.tsx`
- `src/App.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
