import { atom, type Atom } from 'jotai';
import { unwrap } from 'jotai/utils';

export type Loadable<Value> =
  | { state: 'loading' }
  | { state: 'hasData'; data: Value }
  | { state: 'hasError'; error: unknown };

const LOADING = { state: 'loading' } as const;
// unwrap caches by (atom, fallback): the fallback must be one stable function, not an inline arrow.
const loadingFallback = () => LOADING;

const cache = new WeakMap<Atom<unknown>, Atom<Loadable<unknown>>>();

// Jotai 3 has no `loadable` in jotai/utils. This is the same idea in a few lines:
// an async atom that never rejects, plus unwrap that turns "pending" into a plain value.
export function loadable<Value>(anAtom: Atom<Value>): Atom<Loadable<Awaited<Value>>> {
  const cached = cache.get(anAtom);
  if (cached) return cached as Atom<Loadable<Awaited<Value>>>;

  const settledAtom = atom(async (get): Promise<Loadable<Awaited<Value>>> => {
    try {
      return { state: 'hasData', data: await get(anAtom) };
    } catch (error) {
      return { state: 'hasError', error };
    }
  });
  const loadableAtom = unwrap(settledAtom, loadingFallback);

  cache.set(anAtom, loadableAtom as Atom<Loadable<unknown>>);
  return loadableAtom;
}
