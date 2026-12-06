import { useAtomValue, useSetAtom } from 'jotai';
import { useResetAtom } from 'jotai/utils';
import { useState, type ReactElement } from 'react';

import {
  cityAtom,
  emailAtom,
  firstNameAtom,
  fullNameAtom,
  isDirtyAtom,
  lastNameAtom,
  profileAtom,
  zipAtom,
} from '../profile-atoms';
import { TextField } from './text-field';

function FullNamePreview(): ReactElement {
  const fullName = useAtomValue(fullNameAtom);
  return <p>Full name: {fullName || '—'}</p>;
}

function FullNameInput(): ReactElement {
  // A local draft: binding the input straight to fullNameAtom would eat the space you just typed.
  const [draft, setDraft] = useState('');
  const setFullName = useSetAtom(fullNameAtom);

  return (
    <div className="row">
      <label>
        Paste full name <input value={draft} onChange={(event) => setDraft(event.target.value)} />
      </label>
      <button
        type="button"
        onClick={() => {
          setFullName(draft);
          setDraft('');
        }}
      >
        Apply full name
      </button>
    </div>
  );
}

function ResetButton(): ReactElement {
  const isDirty = useAtomValue(isDirtyAtom);
  const reset = useResetAtom(profileAtom);

  return (
    <button type="button" disabled={!isDirty} onClick={reset}>
      Reset form
    </button>
  );
}

// The form itself reads no atoms, so typing in one field re-renders only that field
// (and the small components that depend on the changed value).
export function ProfileForm(): ReactElement {
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <TextField label="First name" atom={firstNameAtom} />
      <TextField label="Last name" atom={lastNameAtom} />
      <TextField label="Email" atom={emailAtom} />
      <TextField label="City" atom={cityAtom} />
      <TextField label="ZIP" atom={zipAtom} />
      <FullNamePreview />
      <FullNameInput />
      <ResetButton />
    </form>
  );
}
