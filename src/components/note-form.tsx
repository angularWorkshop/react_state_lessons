import { useState, type FormEvent, type ReactElement } from 'react';

import { useAddNoteMutation, type ApiError } from '../services/notes-api';

export function NoteForm(): ReactElement {
  const [addNote, { isLoading }] = useAddNoteMutation();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setError(null);
    try {
      // unwrap() turns { error } into a rejected promise, so the draft is cleared only on success.
      await addNote(text).unwrap();
      setDraft('');
    } catch (caught) {
      setError((caught as ApiError).message);
    }
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <input aria-label="Note" value={draft} onChange={(event) => setDraft(event.target.value)} />
      <button type="submit" disabled={isLoading}>
        Add note
      </button>
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : null}
    </form>
  );
}
