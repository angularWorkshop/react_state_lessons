import { useState, type FormEvent, type ReactElement } from 'react';

import type { Track } from '../store/player-store';

// TODO: take `tracks`, `currentId`, `addTrack`, `play` and `removeTrack` from usePlayerStore.
// - submitting the form adds the track and clears the field
// - the track button calls play(id) and has aria-current="true" when the track is current
// - "Remove <title>" calls removeTrack(id)

export function Playlist(): ReactElement {
  const [draft, setDraft] = useState('');
  const tracks: Track[] = [];
  const currentId = null as number | null;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
  }

  return (
    <section>
      <form className="row" onSubmit={handleSubmit}>
        <input aria-label="Track title" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="submit">Add track</button>
      </form>
      {tracks.length === 0 ? (
        <p className="muted">Playlist is empty</p>
      ) : (
        <ul aria-label="Playlist">
          {tracks.map((track) => (
            <li key={track.id} className="row">
              <button type="button" aria-current={track.id === currentId ? 'true' : undefined}>
                {track.title}
              </button>
              <button type="button">Remove {track.title}</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
