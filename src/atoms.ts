import { atom } from 'jotai';

// The only stored temperature. Everything else is derived from it.
export const celsiusAtom = atom(20);

// Read-write derived atom: no value of its own, it reads and writes celsiusAtom.
export const fahrenheitAtom = atom(
  (get) => (get(celsiusAtom) * 9) / 5 + 32,
  (_get, set, fahrenheit: number) => {
    set(celsiusAtom, ((fahrenheit - 32) * 5) / 9);
  },
);

export const readingsAtom = atom<number[]>([]);

const roundTenth = (value: number) => Math.round(value * 10) / 10;

// Write-only "action" atoms: the first argument (read) is null.
// Save what the user sees in the field (one decimal), not 37.77777777777778.
export const saveReadingAtom = atom(null, (get, set) => {
  set(readingsAtom, [...get(readingsAtom), roundTenth(get(celsiusAtom))]);
});

// A new [] is a new reference: subscribers would be notified for nothing.
export const clearReadingsAtom = atom(null, (get, set) => {
  if (get(readingsAtom).length === 0) return;
  set(readingsAtom, []);
});

// Read-only derived atoms. They depend on readingsAtom only,
// so changing the temperature does not recompute them.
export const averageAtom = atom((get) => {
  const readings = get(readingsAtom);
  if (readings.length === 0) return null;
  return readings.reduce((sum, value) => sum + value, 0) / readings.length;
});

export const rangeAtom = atom((get) => {
  const readings = get(readingsAtom);
  if (readings.length === 0) return null;
  return { min: Math.min(...readings), max: Math.max(...readings) };
});
