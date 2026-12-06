import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { DEFAULT_PREFS, PREFS_KEY, type PrefsState } from './prefs-types';

// TODO: finish the persist setup.
// - save only `theme`, `fontSize` and `bookmarks` (not the draft, not the hydration flag)
// - the current schema is PREFS_VERSION; older data goes through migratePrefs from ./migrations
// - `hasHydrated` becomes true once the saved prefs are loaded (persist has a callback for that)
// - broken JSON under PREFS_KEY must be treated as "nothing saved" and removed from localStorage,
//   otherwise the store never reports itself as hydrated
export const usePrefsStore = create<PrefsState>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFS,
      draft: '',
      hasHydrated: false,

      setTheme: (theme) => set({ theme }),

      // TODO: clamp to FONT_SIZE_MIN..FONT_SIZE_MAX and round
      setFontSize: (size) => set({ fontSize: size }),

      setDraft: (draft) => set({ draft }),

      // TODO: add the trimmed draft as a bookmark and clear the draft.
      // Ignore empty titles and case-insensitive duplicates; the new id is the largest id + 1.
      addBookmark: () => {},

      removeBookmark: (id) => set((state) => ({ bookmarks: state.bookmarks.filter((bookmark) => bookmark.id !== id) })),

      markHydrated: () => set({ hasHydrated: true }),
    }),
    {
      name: PREFS_KEY,
    },
  ),
);
