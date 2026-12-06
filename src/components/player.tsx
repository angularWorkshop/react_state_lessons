import { useMachine } from '@xstate/react';
import type { ReactElement } from 'react';

import { playerMachine, type Track } from '../machines/player-machine';
import { Playlist } from './playlist';

export function Player({ tracks }: { tracks: Track[] }): ReactElement {
  const [snapshot, send] = useMachine(playerMachine, { input: { tracks } });
  const { index, volume, muted, repeat } = snapshot.context;
  const current = snapshot.context.tracks[index];

  const playing = snapshot.matches({ active: 'playing' });
  const paused = snapshot.matches({ active: 'paused' });

  let status = 'Stopped';
  if (!current) status = 'No tracks';
  else if (playing) status = `Playing: ${current.title}`;
  else if (paused) status = `Paused: ${current.title}`;

  return (
    <section>
      <p role="status">{status}</p>

      <div className="row">
        <button type="button" onClick={() => send({ type: 'PREV' })} disabled={!snapshot.can({ type: 'PREV' })}>
          Previous
        </button>
        {playing ? (
          <button type="button" onClick={() => send({ type: 'PAUSE' })}>
            Pause
          </button>
        ) : (
          <button type="button" onClick={() => send({ type: 'PLAY' })} disabled={!snapshot.can({ type: 'PLAY' })}>
            Play
          </button>
        )}
        <button type="button" onClick={() => send({ type: 'STOP' })} disabled={!snapshot.can({ type: 'STOP' })}>
          Stop
        </button>
        <button type="button" onClick={() => send({ type: 'NEXT' })} disabled={!snapshot.can({ type: 'NEXT' })}>
          Next
        </button>
        <button type="button" aria-pressed={repeat} onClick={() => send({ type: 'TOGGLE_REPEAT' })}>
          Repeat
        </button>
      </div>

      <div className="row">
        <label>
          Volume{' '}
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(event) => send({ type: 'VOLUME', value: Number(event.target.value) })}
          />
        </label>
        <span>{muted ? 'Muted' : `Volume: ${volume}`}</span>
        <button type="button" onClick={() => send({ type: 'TOGGLE_MUTE' })}>
          {muted ? 'Unmute' : 'Mute'}
        </button>
      </div>

      <Playlist
        tracks={snapshot.context.tracks}
        currentIndex={snapshot.matches('stopped') ? null : index}
        onSelect={(trackIndex) => send({ type: 'SELECT', index: trackIndex })}
      />
    </section>
  );
}
