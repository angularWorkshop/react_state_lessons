import { useReducer, useState, type FormEvent, type ReactElement } from 'react';

import { formatDuration, INITIAL_TRACKS } from '../playlist/data';
import { createInitialState, playlistReducer, selectCurrentTrack, selectTotalDuration } from '../playlist/reducer';

// TODO:
// - after removing a track, "Add track" silently does nothing (look at how the id is built);
// - "Add track" accepts an empty title and a negative duration;
// - the Play button does nothing yet.
export function Playlist(): ReactElement {
  const [state, dispatch] = useReducer(playlistReducer, INITIAL_TRACKS, createInitialState);
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('');

  const current = selectCurrentTrack(state);

  function addTrack(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const id = `t${state.tracks.length + 1}`;
    dispatch({ type: 'added', track: { id, title, duration: Number(duration) } });
    setTitle('');
    setDuration('');
  }

  function togglePlay(): void {
    // TODO
  }

  let status = 'Nothing playing';
  if (current) {
    status = `${state.isPlaying ? 'Playing' : 'Paused'}: ${current.title}`;
  }

  return (
    <section aria-label="Playlist">
      <h1>Playlist</h1>
      <p role="status">{status}</p>
      <div className="row">
        <button type="button" onClick={() => dispatch({ type: 'skipped', direction: 'previous' })}>
          Previous
        </button>
        <button type="button" onClick={togglePlay} disabled={state.tracks.length === 0}>
          {state.isPlaying ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={() => dispatch({ type: 'skipped', direction: 'next' })}>
          Next
        </button>
        <label>
          <input type="checkbox" checked={state.repeat} onChange={() => dispatch({ type: 'repeatToggled' })} />
          Repeat
        </label>
      </div>

      <ol aria-label="Tracks">
        {state.tracks.map((track, index) => (
          <li key={track.id}>
            <span>
              {track.title} ({formatDuration(track.duration)})
            </span>{' '}
            <button type="button" aria-label={`Play ${track.title}`} onClick={() => dispatch({ type: 'played', id: track.id })}>
              ▶
            </button>
            <button
              type="button"
              aria-label={`Move ${track.title} up`}
              disabled={index === 0}
              onClick={() => dispatch({ type: 'moved', id: track.id, direction: 'up' })}
            >
              ↑
            </button>
            <button
              type="button"
              aria-label={`Move ${track.title} down`}
              disabled={index === state.tracks.length - 1}
              onClick={() => dispatch({ type: 'moved', id: track.id, direction: 'down' })}
            >
              ↓
            </button>
            <button type="button" aria-label={`Remove ${track.title}`} onClick={() => dispatch({ type: 'removed', id: track.id })}>
              ✕
            </button>
          </li>
        ))}
      </ol>
      <p>Total: {formatDuration(selectTotalDuration(state))}</p>

      <form aria-label="Add track" className="row" onSubmit={addTrack}>
        <input aria-label="Track title" value={title} onChange={(event) => setTitle(event.target.value)} />
        <input
          aria-label="Duration (seconds)"
          type="number"
          value={duration}
          onChange={(event) => setDuration(event.target.value)}
        />
        <button type="submit">Add track</button>
      </form>
    </section>
  );
}
