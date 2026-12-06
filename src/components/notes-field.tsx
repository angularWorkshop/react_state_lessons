import { useState, type ReactElement } from 'react';

export function NotesField(): ReactElement {
  const [notes, setNotes] = useState('');

  return <textarea aria-label="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} />;
}
