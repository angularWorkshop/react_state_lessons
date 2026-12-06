import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  connectionChanged,
  deleteUndone,
  noteDeleted,
  selectDeleteError,
  selectOnline,
  selectPendingNotes,
  selectVisibleNotes,
} from './notes-slice';

export function NotesList(): ReactElement {
  const dispatch = useAppDispatch();
  const notes = useAppSelector(selectVisibleNotes);
  const pending = useAppSelector(selectPendingNotes);
  const online = useAppSelector(selectOnline);
  const deleteError = useAppSelector(selectDeleteError);

  return (
    <section aria-label="Notes">
      <label className="row">
        <input type="checkbox" checked={!online} onChange={(event) => dispatch(connectionChanged(!event.target.checked))} />
        Offline
      </label>

      <ul aria-label="All notes">
        {notes.map((note) => (
          <li key={note.id} className="row">
            {note.title}
            <button type="button" aria-label={`Delete ${note.title}`} onClick={() => dispatch(noteDeleted(note.id))}>
              ×
            </button>
          </li>
        ))}
      </ul>

      {pending.map((note) => (
        <div key={note.id} className="row muted">
          <span>Deleted «{note.title}»</span>
          <button type="button" aria-label={`Undo delete ${note.title}`} onClick={() => dispatch(deleteUndone(note.id))}>
            Undo
          </button>
        </div>
      ))}

      {deleteError && (
        <p role="alert" className="error">
          Delete failed: {deleteError}
        </p>
      )}
    </section>
  );
}
