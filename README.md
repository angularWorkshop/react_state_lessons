# Zustand: persist with partialize, versions and migrations

Lesson branch for the EduTec course "State management in React".

## Goal

Persist reader settings in localStorage: save only what matters, migrate data of older schema versions, survive broken JSON and do not show defaults before the saved settings are loaded.

## Requirements

- `partialize` saves only `theme`, `fontSize` and `bookmarks`; the storage value is `{ state, version: 2 }`
- `migratePrefs(persisted, version)` upgrades version 0 and 1 step by step, falls back to defaults for missing or odd fields and returns defaults for data from a newer version
- migrated data is written back as version 2
- broken JSON is treated as nothing saved and removed from localStorage
- `onRehydrateStorage` sets `hasHydrated`; `HydrationGate` shows `Loading settings…` until then, also with async storage
- `setFontSize` clamps to 12..24 and rounds; `addBookmark` trims, ignores empty titles and duplicates and continues ids after the largest one

## Files to edit

- `src/store/prefs-store.ts`
- `src/store/migrations.ts`
- `src/components/hydration-gate.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
