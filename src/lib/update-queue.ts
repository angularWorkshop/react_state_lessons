export type Update<T> = T | ((previous: T) => T);

// TODO: compute the state React would get after processing `queue` on top of `base`.
// A function in the queue is an updater: call it with the current intermediate state.
// Anything else is a plain value: it replaces the intermediate state.
// An empty queue returns `base` itself.
export function processQueue<T>(base: T, queue: readonly Update<T>[]): T {
  void queue;
  return base;
}
