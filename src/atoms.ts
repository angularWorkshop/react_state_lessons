import { atom } from 'jotai';

// TODO: Celsius is the only stored temperature. Build the rest on top of it:
//   - fahrenheitAtom reads Celsius and converts, and writing Fahrenheit converts back into celsiusAtom;
//   - saveReadingAtom and clearReadingsAtom are write-only action atoms (read argument is null);
//   - averageAtom and rangeAtom are read-only derived atoms (null for an empty list).
// The rules are in the task, under "Behaviour rules".

export const celsiusAtom = atom(20);

export const fahrenheitAtom = atom(
  (_get) => 0,
  (_get, _set, _fahrenheit: number) => {},
);

export const readingsAtom = atom<number[]>([]);

export const saveReadingAtom = atom(null, (_get, _set) => {});

export const clearReadingsAtom = atom(null, (_get, _set) => {});

export const averageAtom = atom<number | null>((_get) => null);

export const rangeAtom = atom<{ min: number; max: number } | null>((_get) => null);
