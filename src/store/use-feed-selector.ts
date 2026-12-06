import { useRef, useSyncExternalStore } from 'react';

import type { FeedState } from '../feed/types';
import { feedStore } from './feed-store';

// useSyncExternalStore + selector, as in T07. `isEqual` lets a caller keep the previous result
// when a selector returns a new array with the same items.
export function useFeedSelector<R>(
  selector: (state: FeedState) => R,
  isEqual: (a: R, b: R) => boolean = Object.is,
): R {
  const last = useRef<{ value: R } | null>(null);

  const getSnapshot = (): R => {
    const next = selector(feedStore.getState());
    if (last.current && isEqual(last.current.value, next)) {
      return last.current.value;
    }
    last.current = { value: next };
    return next;
  };

  return useSyncExternalStore(feedStore.subscribe, getSnapshot, getSnapshot);
}

export function sameItems<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((item, index) => Object.is(item, b[index]));
}
