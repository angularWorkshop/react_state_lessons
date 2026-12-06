import { DEFAULT_PREFS, PREFS_VERSION, type Bookmark, type PersistedPrefs, type Theme } from './prefs-types';

const FONT_SIZES: Record<string, number> = { small: 14, medium: 16, large: 18 };

type Loose = Record<string, unknown>;

function asObject(value: unknown): Loose {
  return typeof value === 'object' && value !== null ? (value as Loose) : {};
}

// Steps run one after another: data of version 0 goes through 0 → 1 and then 1 → 2.
export function migratePrefs(persisted: unknown, version: number): PersistedPrefs {
  // Written by a newer version of the app: we cannot read it safely.
  if (version > PREFS_VERSION) return { ...DEFAULT_PREFS };

  let state = asObject(persisted);

  if (version < 1) {
    const favorites = Array.isArray(state.favorites) ? state.favorites : [];
    state = {
      theme: (state.darkMode === true ? 'dark' : 'light') satisfies Theme,
      fontSize: state.fontSize,
      bookmarks: favorites
        .filter((title): title is string => typeof title === 'string')
        .map((title, index): Bookmark => ({ id: index + 1, title })),
    };
  }

  if (version < 2) {
    const size = typeof state.fontSize === 'string' ? FONT_SIZES[state.fontSize] : undefined;
    state = { ...state, fontSize: size ?? DEFAULT_PREFS.fontSize };
  }

  return {
    theme: (state.theme as Theme | undefined) ?? DEFAULT_PREFS.theme,
    fontSize: state.fontSize as number,
    bookmarks: Array.isArray(state.bookmarks) ? (state.bookmarks as Bookmark[]) : [],
  };
}
