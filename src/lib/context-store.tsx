import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactElement,
  type ReactNode,
  type SetStateAction,
} from 'react';

import type { Store } from './create-store';

export interface ProviderProps<T> {
  initialState: T;
  children?: ReactNode;
}

export interface ContextStore<T extends object> {
  Provider: (props: ProviderProps<T>) => ReactElement;
  useStoreApi: () => Store<T>;
  useStoreSelector: <U>(selector: (state: T) => U, isEqual?: (a: U, b: U) => boolean) => U;
}

// TODO: this is the usual "state in context" approach. It works, but every change of the state
// creates a new context value, and React re-renders EVERY consumer, whatever it selects.
//
// Rewrite it so that:
//   - the Provider creates ONE store with createStore(initialState) from './create-store'
//     and passes the store itself through context (it never changes);
//   - a new `initialState` on a later render does not recreate the store;
//   - useStoreApi throws `${name} store is missing: wrap the tree in <${name}Provider>` without a provider;
//   - useStoreSelector subscribes with useSyncExternalStore and, when isEqual(previous, next) is true,
//     returns the previous value (otherwise an object selector produces a new snapshot on every read).
export function createContextStore<T extends object>(name: string): ContextStore<T> {
  interface ContextValue {
    state: T;
    setState: Dispatch<SetStateAction<T>>;
    initialState: T;
  }

  const StateContext = createContext<ContextValue | null>(null);
  StateContext.displayName = `${name}State`;

  function Provider({ initialState, children }: ProviderProps<T>): ReactElement {
    const [state, setState] = useState(initialState);
    return <StateContext.Provider value={{ state, setState, initialState }}>{children}</StateContext.Provider>;
  }

  function useStoreApi(): Store<T> {
    const { state, setState, initialState } = useContext(StateContext)!;

    // A brand-new object on every render.
    return {
      getState: () => state,
      getInitialState: () => initialState,
      setState: (patch) =>
        setState((previous) => ({ ...previous, ...(typeof patch === 'function' ? patch(previous) : patch) })),
      subscribe: () => () => {},
    };
  }

  function useStoreSelector<U>(selector: (state: T) => U, _isEqual: (a: U, b: U) => boolean = Object.is): U {
    return selector(useStoreApi().getState());
  }

  return { Provider, useStoreApi, useStoreSelector };
}
