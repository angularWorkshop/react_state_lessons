import { useCallback, useSyncExternalStore } from 'react';

export function useMediaQuery(query: string): boolean {
  // A new subscribe function makes React unsubscribe and subscribe again,
  // so it must change only when the query changes.
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );

  // `matches` is a boolean, so the snapshot is stable between changes.
  const getSnapshot = () => window.matchMedia(query).matches;

  // No window on the server: assume "does not match" and never call matchMedia there.
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
