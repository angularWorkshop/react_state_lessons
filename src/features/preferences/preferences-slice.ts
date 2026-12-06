import { createSlice } from '@reduxjs/toolkit';

export interface PreferencesState {
  theme: 'light' | 'dark';
  favoritesOnly: boolean;
}

export const PREFERENCES_KEY = 'bookshelf:preferences';

const initialState: PreferencesState = { theme: 'light', favoritesOnly: false };

export const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    themeToggled(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    favoritesOnlyToggled(state) {
      state.favoritesOnly = !state.favoritesOnly;
    },
  },
  selectors: {
    selectTheme: (state) => state.theme,
    selectFavoritesOnly: (state) => state.favoritesOnly,
  },
});

export const { themeToggled, favoritesOnlyToggled } = preferencesSlice.actions;
export const { selectTheme, selectFavoritesOnly } = preferencesSlice.selectors;

export function loadPreferences(): PreferencesState | undefined {
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY);
    return raw ? { ...initialState, ...(JSON.parse(raw) as Partial<PreferencesState>) } : undefined;
  } catch {
    return undefined;
  }
}
