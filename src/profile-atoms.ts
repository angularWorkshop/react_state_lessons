import { atom, type SetStateAction } from 'jotai';
import { RESET } from 'jotai/utils';

export type Address = { city: string; zip: string };
export type Profile = { firstName: string; lastName: string; email: string; address: Address };

export const INITIAL_PROFILE: Profile = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  address: { city: 'London', zip: '10001' },
};

// TODO: profileAtom must understand RESET (see jotai/utils).
export const profileAtom = atom(INITIAL_PROFILE);

export type LensAction<Value> = SetStateAction<Value> | typeof RESET;

// A "lens": a read-write derived atom focused on one part of profileAtom.
// TODO: implement the write part. It gets a value, an updater function or RESET
// (RESET means "the value of this part in INITIAL_PROFILE"). The rules are in the task, under "Behaviour rules".
export function lensAtom<Value>(
  view: (profile: Profile) => Value,
  update: (profile: Profile, value: Value) => Profile,
) {
  return atom(
    (get) => view(get(profileAtom)),
    (_get, _set, _action: LensAction<Value>) => {
      void update;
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

// TODO: a lens for profile.address.city
export const cityAtom = lensAtom(
  (profile) => profile.address.city,
  (profile, _city) => profile,
);

// TODO: a lens for profile.address.zip
const zipLensAtom = lensAtom(
  (profile) => profile.address.zip,
  (profile, _zip) => profile,
);

export function normalizeZip(value: string): string {
  return value.replace(/\D/g, '').slice(0, 5);
}

// TODO: normalize the value before it reaches the lens.
export const zipAtom = atom(
  (get) => get(zipLensAtom),
  (_get, set, value: string | typeof RESET) => {
    set(zipLensAtom, value);
  },
);

// TODO: read "First Last" (trimmed), write splits a string into first name and the rest.
export const fullNameAtom = atom(
  (_get) => '',
  (_get, _set, _fullName: string) => {},
);

// TODO: is the profile different from INITIAL_PROFILE?
export const isDirtyAtom = atom((get) => get(profileAtom) !== INITIAL_PROFILE);
