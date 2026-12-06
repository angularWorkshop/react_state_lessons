export type Listener = () => void;

export interface Store<T extends object> {
  getState: () => T;
  setState: (patch: Partial<T> | ((state: T) => Partial<T>)) => void;
  subscribe: (listener: Listener) => () => void;
}

export function createStore<T extends object>(initialState: T): Store<T> {
  let state = initialState;
  const listeners = new Set<Listener>();

  return {
    getState: () => state,

    setState: (patch) => {
      const partial = typeof patch === 'function' ? patch(state) : patch;
      const changed = (Object.keys(partial) as (keyof T)[]).some((key) => !Object.is(partial[key], state[key]));

      if (!changed) {
        return;
      }

      // Never mutate: a new object tells React that the snapshot changed.
      state = { ...state, ...partial };

      // Iterate over a copy: a listener may subscribe or unsubscribe while we are notifying.
      for (const listener of [...listeners]) {
        listener();
      }
    },

    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
