import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import { migratePrefs } from './migrations';
import {
  DEFAULT_PREFS,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  PREFS_KEY,
  PREFS_VERSION,
  type PersistedPrefs,
  type PrefsState,
} from './prefs-types';

// Broken JSON in localStorage makes persist skip the success path: hasHydrated stays false
// and a `set` from onRehydrateStorage would write half a state back. Treat it as "nothing saved".
const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    const raw = localStorage.getItem(name);
    if (raw === null) return null;
    try {
      JSON.parse(raw);
      return raw;
    } catch {
      localStorage.removeItem(name);
      return null;
    }
  },
  setItem: (name, value) => localStorage.setItem(name, value),
  removeItem: (name) => localStorage.removeItem(name),
};

export const usePrefsStore = create<PrefsState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PREFS,
      draft: '',
      hasHydrated: false,

      setTheme: (theme) => set({ theme }),

      setFontSize: (size) =>
        set({ fontSize: Math.round(Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, size))) }),

      setDraft: (draft) => set({ draft }),

      addBookmark: () => {
        const { draft, bookmarks } = get();
        const title = draft.trim();
        if (!title) return;
        if (bookmarks.some((bookmark) => bookmark.title.toLowerCase() === title.toLowerCase())) return;
        const id = bookmarks.reduce((max, bookmark) => Math.max(max, bookmark.id), 0) + 1;
        set({ bookmarks: [...bookmarks, { id, title }], draft: '' });
      },

      removeBookmark: (id) => set((state) => ({ bookmarks: state.bookmarks.filter((bookmark) => bookmark.id !== id) })),

      markHydrated: () => set({ hasHydrated: true }),
    }),
    {
      name: PREFS_KEY,
      version: PREFS_VERSION,
      storage: createJSONStorage(() => safeLocalStorage),
      // Only user settings are saved; the draft and the hydration flag live in memory.
      partialize: (state): PersistedPrefs => ({
        theme: state.theme,
        fontSize: state.fontSize,
        bookmarks: state.bookmarks,
      }),
      migrate: migratePrefs,
      // The outer function runs before reading storage, the inner one after the state is restored.
      onRehydrateStorage: () => (state) => state?.markHydrated(),
    },
  ),
);
