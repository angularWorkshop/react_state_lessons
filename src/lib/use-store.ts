import type { Store } from './create-store';

export type EqualityFn<U> = (a: U, b: U) => boolean;

export function useStore<T extends object, U>(
  store: Store<T>,
  selector: (state: T) => U,
  _isEqual: EqualityFn<U> = Object.is,
): U {
  // TODO: this reads the state once and never subscribes, so the component never updates.
  // Build it on useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot):
  // - the snapshot is selector(store.getState());
  // - remember the last returned value (useRef) and return it again when isEqual(last, next),
  //   otherwise a selector that builds a new object makes React re-render forever.
  return selector(store.getState());
}
