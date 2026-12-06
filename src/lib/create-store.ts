export type Listener = () => void;

export interface Store<T extends object> {
  getState: () => T;
  setState: (patch: Partial<T> | ((state: T) => Partial<T>)) => void;
  subscribe: (listener: Listener) => () => void;
}

export function createStore<T extends object>(initialState: T): Store<T> {
  const state = initialState;

  return {
    getState: () => state,

    setState: (_patch) => {
      // TODO:
      // 1. patch is either an object or a function (state) => partial
      // 2. if no key of the partial actually changed (Object.is), do nothing
      // 3. otherwise create a NEW state object: { ...state, ...partial }
      // 4. call the listeners. Keep in mind that a listener may subscribe or
      //    unsubscribe while you are walking through them.
    },

    subscribe: (_listener) => {
      // TODO: remember the listener (a Set is handy) and return a function that removes it.
      // Calling that function twice must be harmless.
      return () => {};
    },
  };
}
