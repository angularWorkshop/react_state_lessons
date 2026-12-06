import { useState, type FormEvent, type ReactElement } from 'react';

import { useAddNoteMutation } from '../services/notes-api';

// TODO: the form clears the input even when the server rejects the note and never shows why.
// Trim the text, skip empty drafts, keep the draft and show the error on failure,
// disable "Add note" while the request is in flight.

export function NoteForm(): ReactElement {
  const [addNote] = useAddNoteMutation();
  const [draft, setDraft] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    await addNote(draft);
    setDraft('');
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <input aria-label="Note" value={draft} onChange={(event) => setDraft(event.target.value)} />
      <button type="submit">Add note</button>
    </form>
  );
}
