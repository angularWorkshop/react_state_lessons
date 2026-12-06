export type Family<Param, AtomType> = ((param: Param) => AtomType) & {
  has: (param: Param) => boolean;
  remove: (param: Param) => void;
  size: () => number;
};

// TODO: Jotai 3.1 has no atomFamily. Cache one atom per param in a Map:
// the same param always returns the same atom, remove() forgets it, has() and size() look into the Map.
export function createFamily<Param, AtomType>(create: (param: Param) => AtomType): Family<Param, AtomType> {
  const family = (param: Param): AtomType => create(param);

  return Object.assign(family, {
    has: (_param: Param) => false,
    remove: (_param: Param) => {},
    size: () => 0,
  });
}
