import type { PersistedPrefs } from './prefs-types';

// TODO: bring data of any older version up to version 2 (the schemas are described in prefs-types.ts).
// - run the steps one after another: version 0 goes 0 → 1 → 2, version 1 goes 1 → 2
// - missing or odd fields fall back to defaults (no favorites → [], unknown font size → 16,
//   non-string favorites are dropped)
// - data from a NEWER version than PREFS_VERSION cannot be trusted: return the defaults
export function migratePrefs(persisted: unknown, _version: number): PersistedPrefs {
  return persisted as PersistedPrefs;
}
