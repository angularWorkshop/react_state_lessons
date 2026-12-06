import { useState, type FormEvent, type ReactElement } from 'react';

import { useAppDispatch } from '../../app/hooks';
import { addUser } from './users-thunks';

export function AddUserForm(): ReactElement {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    // TODO: dispatch(...) never throws, even when the thunk is rejected.
    //       Use .unwrap(): clear the field only on success, show the error message on failure
    //       (isApiError from '../../api/api-error' helps to read it), disable the button while saving.
    await dispatch(addUser(name));
    setName('');
    setSaving(false);
    setError(null);
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Add user'}
      </button>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </form>
  );
}
