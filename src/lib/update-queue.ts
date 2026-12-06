export type Update<T> = T | ((previous: T) => T);

// The same rule React uses when it computes the next state from queued setState calls.
export function processQueue<T>(base: T, queue: readonly Update<T>[]): T {
  let state = base;
  for (const update of queue) {
    state = typeof update === 'function' ? (update as (previous: T) => T)(state) : update;
  }
  return state;
}
