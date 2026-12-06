import { atom } from 'jotai';
import { createJSONStorage } from 'jotai/utils';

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

// TODO: a JSON storage (createJSONStorage) that returns initialValue instead of anything
// isValid() rejects: in getItem and in values coming from the `storage` event (subscribe).
export function validatedStorage<Value>(isValid: (value: unknown) => value is Value): SyncStorage<Value> {
  void isValid;
  return createJSONStorage<Value>();
}

export const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark';
export const isFontSize = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= MIN_FONT && value <= MAX_FONT;

// TODO: atomWithStorage from 'jotai/utils' with keys 'settings:theme' and 'settings:font-size',
// validatedStorage(...) and { getOnInit: true }.
export const themeAtom = atom<Theme>('light');
export const fontSizeAtom = atom(DEFAULT_FONT);

// TODO: add `delta` to the font size, keep the result within MIN_FONT..MAX_FONT
export const changeFontSizeAtom = atom(null, (_get, _set, _delta: number) => {});

// TODO: write RESET (from 'jotai/utils') to both storage atoms
export const resetSettingsAtom = atom(null, (_get, _set) => {});
