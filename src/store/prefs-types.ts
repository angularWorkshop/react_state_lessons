export type Theme = 'light' | 'dark' | 'system';

export interface Bookmark {
  id: number;
  title: string;
}

/** The part of the state that goes to localStorage (schema version 2). */
export interface PersistedPrefs {
  theme: Theme;
  fontSize: number;
  bookmarks: Bookmark[];
}

export interface PrefsState extends PersistedPrefs {
  /** Text of the "new bookmark" field. Not persisted. */
  draft: string;
  /** Becomes true when the saved prefs are loaded. Not persisted. */
  hasHydrated: boolean;
  setTheme: (theme: Theme) => void;
  setFontSize: (size: number) => void;
  setDraft: (draft: string) => void;
  addBookmark: () => void;
  removeBookmark: (id: number) => void;
  markHydrated: () => void;
}

export const PREFS_KEY = 'reader-prefs';
export const PREFS_VERSION = 2;
export const FONT_SIZE_MIN = 12;
export const FONT_SIZE_MAX = 24;

export const DEFAULT_PREFS: PersistedPrefs = {
  theme: 'system',
  fontSize: 16,
  bookmarks: [],
};

/*
 * Old schemas, as they may still sit in users' browsers:
 *
 * version 0: { darkMode: boolean; fontSize: 'small' | 'medium' | 'large'; favorites: string[] }
 * version 1: { theme: Theme; fontSize: 'small' | 'medium' | 'large'; bookmarks: Bookmark[] }
 * version 2: PersistedPrefs (fontSize is a number of pixels)
 *
 * 'small' → 14, 'medium' → 16, 'large' → 18; anything else → 16.
 */
