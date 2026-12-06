export function useOnlineStatus(): boolean {
  // TODO: this reads navigator.onLine once per render and never hears about changes.
  // Build it on useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot):
  // - subscribe: listen to the `online` and `offline` events of window, return a cleanup that removes both;
  // - getSnapshot: navigator.onLine;
  // - getServerSnapshot: true (there is no network status on the server).
  // Declare the functions outside the hook, so React does not resubscribe on every render.
  return navigator.onLine;
}
