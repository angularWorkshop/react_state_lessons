import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { NoteForm } from './components/note-form';
import { useDeleteNoteMutation, useGetNotesQuery, useGetProfileQuery } from './services/notes-api';

export function NotesCounter(): ReactElement {
  // Same endpoint + same args = same cache entry: no second request.
  const { data } = useGetNotesQuery();
  return <p className="muted">Total notes: {data?.length ?? 0}</p>;
}

export function ProfileCard(): ReactElement {
  const { data } = useGetProfileQuery();
  return <p className="muted">Notes created: {data?.notesCreated ?? '…'}</p>;
}

export function NotesList(): ReactElement {
  const { data: notes, isLoading } = useGetNotesQuery();
  const [deleteNote] = useDeleteNoteMutation();

  if (isLoading) return <p>Loading…</p>;

  return (
    <ul aria-label="Notes">
      {notes?.map((note) => (
        <li key={note.id}>
          {note.text}{' '}
          <button type="button" aria-label={`Delete ${note.text}`} onClick={() => void deleteNote(note.id)}>
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>RTK Query notes</h1>
        <ProfileCard />
        <NotesCounter />
        <NoteForm />
        <NotesList />
      </main>
    </Provider>
  );
}
