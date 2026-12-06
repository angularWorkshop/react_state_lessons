import { useAtom } from 'jotai';
import type { ReactElement } from 'react';

import {
  cityAtom,
  emailAtom,
  firstNameAtom,
  INITIAL_PROFILE,
  lastNameAtom,
  profileAtom,
  zipAtom,
} from '../profile-atoms';
import { TextField } from './text-field';

// TODO: the form works, but it subscribes to the whole profile: every keystroke re-renders
// every field. Move the full name preview, the "Paste full name" input and the reset button
// into small components that read only what they need, reset through jotai/utils,
// and add "Apply full name".
export function ProfileForm(): ReactElement {
  const [profile, setProfile] = useAtom(profileAtom);
  const fullName = `${profile.firstName} ${profile.lastName}`;

  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <TextField label="First name" atom={firstNameAtom} />
      <TextField label="Last name" atom={lastNameAtom} />
      <TextField label="Email" atom={emailAtom} />
      <TextField label="City" atom={cityAtom} />
      <TextField label="ZIP" atom={zipAtom} />
      <p>Full name: {fullName}</p>
      <button type="button" disabled={profile === INITIAL_PROFILE} onClick={() => setProfile(INITIAL_PROFILE)}>
        Reset form
      </button>
    </form>
  );
}
