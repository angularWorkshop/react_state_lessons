import {
  createContext,
  useContext,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from 'react';

import { createStore, type Store } from './create-store';

export interface ProviderProps<T> {
  initialState: T;
  children?: ReactNode;
}

export interface ContextStore<T extends object> {
  Provider: (props: ProviderProps<T>) => ReactElement;
  useStoreApi: () => Store<T>;
  useStoreSelector: <U>(selector: (state: T) => U, isEqual?: (a: U, b: U) => boolean) => U;
}

export function createContextStore<T extends object>(name: string): ContextStore<T> {
  // The context carries the store object. It never changes, so context itself never re-renders anyone.
  const StoreContext = createContext<Store<T> | null>(null);
  StoreContext.displayName = `${name}Store`;

  function Provider({ initialState, children }: ProviderProps<T>): ReactElement {
    // The lazy initializer runs once: a new initialState on the next render is ignored.
    const [store] = useState(() => createStore(initialState));
    return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
  }

  function useStoreApi(): Store<T> {
    const store = useContext(StoreContext);
    if (!store) {
      throw new Error(`${name} store is missing: wrap the tree in <${name}Provider>`);
    }
    return store;
  }

  function useStoreSelector<U>(selector: (state: T) => U, isEqual: (a: U, b: U) => boolean = Object.is): U {
    const store = useStoreApi();
    const last = useRef<{ value: U } | null>(null);

    // The selector runs on every snapshot read, so a selector that depends on props is always fresh.
    // If the result equals the previous one, return the previous reference: React compares with Object.is.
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

  return { Provider, useStoreApi, useStoreSelector };
}
