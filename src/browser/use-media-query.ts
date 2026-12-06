export function useMediaQuery(query: string): boolean {
  // TODO: this reads the media query once and never updates. It also crashes on the server,
  // where window.matchMedia does not exist.
  // Use useSyncExternalStore:
  // - subscribe: window.matchMedia(query).addEventListener('change', ...), cleanup removes the listener;
  //   the subscribe function must keep its identity while `query` stays the same (useCallback);
  // - getSnapshot: window.matchMedia(query).matches;
  // - getServerSnapshot: false.
  return window.matchMedia(query).matches;
}
