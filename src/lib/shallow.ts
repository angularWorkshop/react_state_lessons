export function shallowEqual<T>(a: T, b: T): boolean {
  // TODO: compare two values one level deep.
  // - the same value (Object.is) → true
  // - two objects (or two arrays) with the same keys and Object.is-equal values → true
  // - anything else (null, primitives, different key count, array vs object) → false
  return Object.is(a, b);
}
