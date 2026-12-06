// Jotai 3.1 has no atomFamily in jotai/utils. A family is a cache "parameter → atom":
// the same id must always give the same atom, otherwise components re-subscribe on every render.
export type Family<Param, AtomType> = ((param: Param) => AtomType) & {
  has: (param: Param) => boolean;
  // The Map holds every atom it ever created. Without remove() deleted items stay in memory
  // together with their values in every store that read them.
  remove: (param: Param) => void;
  size: () => number;
};

export function createFamily<Param, AtomType>(create: (param: Param) => AtomType): Family<Param, AtomType> {
  const atoms = new Map<Param, AtomType>();

  const family = (param: Param): AtomType => {
    let cached = atoms.get(param);
    if (cached === undefined) {
      cached = create(param);
      atoms.set(param, cached);
    }
    return cached;
  };

  return Object.assign(family, {
    has: (param: Param) => atoms.has(param),
    remove: (param: Param) => {
      atoms.delete(param);
    },
    size: () => atoms.size,
  });
}
