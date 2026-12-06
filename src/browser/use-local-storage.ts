import { useCallback, useMemo, useRef, useSyncExternalStore } from 'react';

export type SetValue<T> = (next: T | ((previous: T) => T)) => void;

// The `storage` event fires only in OTHER tabs. Hooks in this tab are notified through this set.
const sameTabListeners = new Set<() => void>();

function notifySameTab(): void {
  for (const listener of [...sameTabListeners]) {
    listener();
  }
}

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parse<T>(raw: string | null, fallback: T): T {
  if (raw === null) {
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T): [T, SetValue<T>, () => void] {
  // Callers often pass an inline literal ({ fontSize: 14 }); keep the first one.
  const fallback = useRef(initialValue).current;

  const subscribe = useCallback(
    (onChange: () => void) => {
      const onStorage = (event: StorageEvent) => {
        // key === null means localStorage.clear() in another tab.
        if (event.key === null || event.key === key) {
          onChange();
        }
      };
      window.addEventListener('storage', onStorage);
      sameTabListeners.add(onChange);
      return () => {
        window.removeEventListener('storage', onStorage);
        sameTabListeners.delete(onChange);
      };
    },
    [key],
  );

  // The snapshot is the raw string: a primitive, equal to itself until the storage changes.
  // Parsing inside getSnapshot would return a new object on every call and loop forever.
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );
  const value = useMemo(() => parse(raw, fallback), [raw, fallback]);

  const setValue = useCallback<SetValue<T>>(
    (next) => {
      const previous = parse(readRaw(key), fallback);
      const resolved = typeof next === 'function' ? (next as (previous: T) => T)(previous) : next;
      window.localStorage.setItem(key, JSON.stringify(resolved));
      notifySameTab();
    },
    [key, fallback],
  );

  const remove = useCallback(() => {
    window.localStorage.removeItem(key);
    notifySameTab();
  }, [key]);

  return [value, setValue, remove];
}
