export type Listener = () => void;

export interface Store<T extends object> {
  getState: () => T;
  getInitialState: () => T;
  setState: (patch: Partial<T> | ((state: T) => Partial<T>)) => void;
  subscribe: (listener: Listener) => () => void;
}

// The mini store from the useSyncExternalStore lesson, plus getInitialState for resets.
export function createStore<T extends object>(initialState: T): Store<T> {
  let state = initialState;
  const listeners = new Set<Listener>();

  return {
    getState: () => state,
    getInitialState: () => initialState,

    setState: (patch) => {
      const partial = typeof patch === 'function' ? patch(state) : patch;
      const changed = Object.keys(partial).some(
        (key) => !Object.is(partial[key as keyof T], state[key as keyof T]),
      );

      if (!changed) {
        return;
      }

      state = { ...state, ...partial };
      // Iterate over a copy: a listener may subscribe or unsubscribe while we notify.
      Array.from(listeners).forEach((listener) => listener());
    },

    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
