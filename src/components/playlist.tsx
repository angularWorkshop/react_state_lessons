import { useState, type FormEvent, type ReactElement } from 'react';

import { usePlayerStore } from '../store/player-store';

export function Playlist(): ReactElement {
  const [draft, setDraft] = useState('');
  const tracks = usePlayerStore((state) => state.tracks);
  const currentId = usePlayerStore((state) => state.currentId);
  const addTrack = usePlayerStore((state) => state.addTrack);
  const play = usePlayerStore((state) => state.play);
  const removeTrack = usePlayerStore((state) => state.removeTrack);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    addTrack(draft);
    setDraft('');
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
              <button
                type="button"
                aria-current={track.id === currentId ? 'true' : undefined}
                onClick={() => play(track.id)}
              >
                {track.title}
              </button>
              <button type="button" onClick={() => removeTrack(track.id)}>
                Remove {track.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
