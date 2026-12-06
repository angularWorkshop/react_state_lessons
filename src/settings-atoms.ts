import { atom } from 'jotai';
import { atomWithStorage, createJSONStorage, RESET } from 'jotai/utils';

export type Theme = 'light' | 'dark';

export const MIN_FONT = 12;
export const MAX_FONT = 24;
export const DEFAULT_FONT = 16;

type SyncStorage<Value> = {
  getItem: (key: string, initialValue: Value) => Value;
  setItem: (key: string, value: Value) => void;
  removeItem: (key: string) => void;
  subscribe?: (key: string, callback: (value: Value) => void, initialValue: Value) => (() => void) | undefined;
};

// localStorage is user input: someone edited it by hand, an old version of the app wrote
// another format, another tab wrote garbage. Check every value that comes from outside,
// both on read and in the `storage` event. (jotai/utils has unstable_withStorageValidator,
// but it does not check values from the `storage` event.)
export function validatedStorage<Value>(isValid: (value: unknown) => value is Value): SyncStorage<Value> {
  const json = createJSONStorage<unknown>();
  return {
    getItem: (key, initialValue) => {
      const value = json.getItem(key, initialValue);
      return isValid(value) ? value : initialValue;
    },
    setItem: (key, value) => json.setItem(key, value),
    removeItem: (key) => json.removeItem(key),
    subscribe: (key, callback, initialValue) =>
      json.subscribe?.(key, (value) => callback(isValid(value) ? value : initialValue), initialValue),
  };
}

export const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark';
export const isFontSize = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= MIN_FONT && value <= MAX_FONT;

// getOnInit: read localStorage when the atom is created, so the first render already has the saved value.
export const themeAtom = atomWithStorage<Theme>('settings:theme', 'light', validatedStorage(isTheme), {
  getOnInit: true,
});
export const fontSizeAtom = atomWithStorage('settings:font-size', DEFAULT_FONT, validatedStorage(isFontSize), {
  getOnInit: true,
});

export const changeFontSizeAtom = atom(null, (get, set, delta: number) => {
  const next = Math.min(MAX_FONT, Math.max(MIN_FONT, get(fontSizeAtom) + delta));
  if (next !== get(fontSizeAtom)) set(fontSizeAtom, next);
});

// RESET returns the initial value and removes the key from storage.
export const resetSettingsAtom = atom(null, (_get, set) => {
  set(themeAtom, RESET);
  set(fontSizeAtom, RESET);
});
