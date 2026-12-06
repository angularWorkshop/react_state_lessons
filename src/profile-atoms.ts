import { atom, type SetStateAction } from 'jotai';
import { atomWithReset, RESET } from 'jotai/utils';

export type Address = { city: string; zip: string };
export type Profile = { firstName: string; lastName: string; email: string; address: Address };

export const INITIAL_PROFILE: Profile = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  address: { city: 'London', zip: '10001' },
};

// The only stored value. atomWithReset remembers the initial value and understands RESET.
export const profileAtom = atomWithReset(INITIAL_PROFILE);

export type LensAction<Value> = SetStateAction<Value> | typeof RESET;

// A "lens": a read-write derived atom focused on one part of profileAtom.
// view() reads the part, update() puts a new part back without mutating the profile.
export function lensAtom<Value>(
  view: (profile: Profile) => Value,
  update: (profile: Profile, value: Value) => Profile,
) {
  return atom(
    (get) => view(get(profileAtom)),
    (get, set, action: LensAction<Value>) => {
      const profile = get(profileAtom);
      const prev = view(profile);
      const next =
        action === RESET
          ? view(INITIAL_PROFILE)
          : typeof action === 'function'
            ? (action as (prev: Value) => Value)(prev)
            : action;
      // Same value: keep the old profile, nobody gets notified.
      if (Object.is(prev, next)) return;
      set(profileAtom, update(profile, next));
    },
  );
}

export const firstNameAtom = lensAtom(
  (profile) => profile.firstName,
  (profile, firstName) => ({ ...profile, firstName }),
);

export const lastNameAtom = lensAtom(
  (profile) => profile.lastName,
  (profile, lastName) => ({ ...profile, lastName }),
);

export const emailAtom = lensAtom(
  (profile) => profile.email,
  (profile, email) => ({ ...profile, email }),
);

export const cityAtom = lensAtom(
  (profile) => profile.address.city,
  (profile, city) => ({ ...profile, address: { ...profile.address, city } }),
);

const zipLensAtom = lensAtom(
  (profile) => profile.address.zip,
  (profile, zip) => ({ ...profile, address: { ...profile.address, zip } }),
);

export function normalizeZip(value: string): string {
  return value.replace(/\D/g, '').slice(0, 5);
}

// A derived atom on top of another derived atom: normalize first, then the lens compares values.
export const zipAtom = atom(
  (get) => get(zipLensAtom),
  (_get, set, value: string | typeof RESET) => {
    set(zipLensAtom, value === RESET ? RESET : normalizeZip(value));
  },
);

// One value on read, two atoms on write.
export const fullNameAtom = atom(
  (get) => `${get(firstNameAtom)} ${get(lastNameAtom)}`.trim(),
  (_get, set, fullName: string) => {
    const [first = '', ...rest] = fullName.trim().split(/\s+/);
    set(firstNameAtom, first);
    set(lastNameAtom, rest.join(' '));
  },
);

// Compare values, not references: editing a field and typing the old text back is "clean" again.
export const isDirtyAtom = atom((get) => {
  const profile = get(profileAtom);
  return (
    profile.firstName !== INITIAL_PROFILE.firstName ||
    profile.lastName !== INITIAL_PROFILE.lastName ||
    profile.email !== INITIAL_PROFILE.email ||
    profile.address.city !== INITIAL_PROFILE.address.city ||
    profile.address.zip !== INITIAL_PROFILE.address.zip
  );
});
