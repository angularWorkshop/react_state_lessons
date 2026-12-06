import { useRef, useSyncExternalStore } from 'react';

import type { Store } from './create-store';

export type EqualityFn<U> = (a: U, b: U) => boolean;

export function useStore<T extends object, U>(
  store: Store<T>,
  selector: (state: T) => U,
  isEqual: EqualityFn<U> = Object.is,
): U {
  // The last value we handed to React. If the new selection is "equal" to it,
  // we return the old reference, so React sees an unchanged snapshot.
  const last = useRef<{ value: U } | null>(null);

  const getSnapshot = (): U => {
    const next = selector(store.getState());
    if (last.current && isEqual(last.current.value, next)) {
      return last.current.value;
    }
    last.current = { value: next };
    return next;
  };

  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
