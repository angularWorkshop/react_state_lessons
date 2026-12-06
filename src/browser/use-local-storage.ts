import { useCallback, useState } from 'react';

export type SetValue<T> = (next: T | ((previous: T) => T)) => void;

// TODO: this version keeps a private copy in useState. Each component has its own copy,
// so two components with the same key drift apart, and changes from other tabs never arrive.
// Rebuild it on useSyncExternalStore with localStorage as the source of truth:
// - the snapshot is the RAW string from localStorage.getItem(key) (parse it outside getSnapshot,
//   a parsed object is new on every call);
// - broken JSON or a missing key → the initial value (remember the first initialValue: callers pass literals);
// - subscribe to the `storage` event (it fires only in OTHER tabs; event.key === null means clear());
// - notify the hooks of this tab yourself after setValue / remove;
// - the server snapshot is null.
export function useLocalStorage<T>(key: string, initialValue: T): [T, SetValue<T>, () => void] {
  const [value, setState] = useState<T>(() => {
    const raw = window.localStorage.getItem(key);
    return raw === null ? initialValue : (JSON.parse(raw) as T);
  });

  const setValue = useCallback<SetValue<T>>(
    (next) => {
      setState((previous) => {
        const resolved = typeof next === 'function' ? (next as (previous: T) => T)(previous) : next;
        window.localStorage.setItem(key, JSON.stringify(resolved));
        return resolved;
      });
    },
    [key],
  );

  const remove = useCallback(() => {
    window.localStorage.removeItem(key);
    setState(initialValue);
  }, [key, initialValue]);

  return [value, setValue, remove];
}
