import { useState, type FormEvent, type ReactElement } from 'react';

import { isApiError } from '../../api/api-error';
import { useAppDispatch } from '../../app/hooks';
import { addUser } from './users-thunks';

export function AddUserForm(): ReactElement {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      // unwrap() returns the payload or throws: rejectWithValue's value or a SerializedError
      await dispatch(addUser(name)).unwrap();
      setName('');
    } catch (caught) {
      setError(isApiError(caught) ? caught.message : ((caught as { message?: string }).message ?? 'Unknown error'));
    } finally {
      setSaving(false);
    }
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
