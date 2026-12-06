// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnySelector = (...args: any[]) => unknown;

export type SelectorResults<Inputs extends AnySelector[]> = {
  [K in keyof Inputs]: ReturnType<Inputs[K]>;
};

export interface MemoizedSelector<Args extends unknown[], Result> {
  (...args: Args): Result;
  recomputations: () => number;
}

// TODO: this caches by ARGUMENTS: any new state object (even a change in an unrelated table)
// throws the cache away. Cache by the RESULTS of the input selectors instead:
// - call every input selector with all arguments (state, and the extra ones like an id)
// - if every result is Object.is-equal to the previous one, return the previous result
// - otherwise call the combiner with the results, remember them and count a recomputation
export function createSelector<Inputs extends [AnySelector, ...AnySelector[]], Result>(
  inputs: [...Inputs],
  combiner: (...values: SelectorResults<Inputs>) => Result,
): MemoizedSelector<Parameters<Inputs[0]>, Result> {
  let lastArgs: unknown[] | null = null;
  let lastResult: Result;
  let recomputations = 0;

  const selector = (...args: Parameters<Inputs[0]>): Result => {
    if (lastArgs && args.length === lastArgs.length && args.every((arg, index) => Object.is(arg, lastArgs![index]))) {
      return lastResult;
    }
    recomputations += 1;
    lastArgs = args;
    const values = inputs.map((input) => input(...args)) as SelectorResults<Inputs>;
    lastResult = combiner(...values);
    return lastResult;
  };

  return Object.assign(selector, { recomputations: () => recomputations });
}
