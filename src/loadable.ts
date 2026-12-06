import { atom, type Atom } from 'jotai';

export type Loadable<Value> =
  | { state: 'loading' }
  | { state: 'hasData'; data: Value }
  | { state: 'hasError'; error: unknown };

// TODO: Jotai 3 has no `loadable` in jotai/utils. Build it from what is there:
// an async atom that awaits anAtom and never rejects (it returns hasData or hasError),
// wrapped in unwrap() with a fallback that gives { state: 'loading' }.
// The same source atom must always get the same loadable atom back.
export function loadable<Value>(anAtom: Atom<Value>): Atom<Loadable<Awaited<Value>>> {
  void anAtom;
  return atom((): Loadable<Awaited<Value>> => ({ state: 'loading' }));
}
