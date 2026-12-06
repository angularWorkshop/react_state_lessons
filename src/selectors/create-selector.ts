// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnySelector = (...args: any[]) => unknown;

export type SelectorResults<Inputs extends AnySelector[]> = {
  [K in keyof Inputs]: ReturnType<Inputs[K]>;
};

export interface MemoizedSelector<Args extends unknown[], Result> {
  (...args: Args): Result;
  recomputations: () => number;
}

export function createSelector<Inputs extends [AnySelector, ...AnySelector[]], Result>(
  inputs: [...Inputs],
  combiner: (...values: SelectorResults<Inputs>) => Result,
): MemoizedSelector<Parameters<Inputs[0]>, Result> {
  let lastValues: unknown[] | null = null;
  let lastResult: Result;
  let recomputations = 0;

  const selector = (...args: Parameters<Inputs[0]>): Result => {
    // Input selectors are cheap lookups, they run on every call.
    const values = inputs.map((input) => input(...args));

    if (lastValues && values.every((value, index) => Object.is(value, lastValues![index]))) {
      return lastResult;
    }

    recomputations += 1;
    lastValues = values;
    lastResult = combiner(...(values as SelectorResults<Inputs>));
    return lastResult;
  };

  return Object.assign(selector, { recomputations: () => recomputations });
}
