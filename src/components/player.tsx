// TODO: компонент хранит своё состояние рядом с машиной и не спрашивает у неё, что можно сделать.
// Убери useState, читай всё из snapshot, а доступность кнопок бери из snapshot.can(...).
import { useMachine } from '@xstate/react';
import { useState, type ReactElement } from 'react';

import { playerMachine, type Track } from '../machines/player-machine';
import { Playlist } from './playlist';

export function Player({ tracks }: { tracks: Track[] }): ReactElement {
  const [snapshot, send] = useMachine(playerMachine, { input: { tracks } });
  const [volume, setVolume] = useState(50);
  const current = snapshot.context.tracks[snapshot.context.index];
  const playing = snapshot.value === 'playing';

  let status = 'Stopped';
  if (current && playing) status = `Playing: ${current.title}`;

  return (
    <section>
      <p role="status">{status}</p>

      <div className="row">
        <button type="button" onClick={() => send({ type: 'PREV' })}>
          Previous
        </button>
        <button type="button" onClick={() => send({ type: playing ? 'PAUSE' : 'PLAY' })}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={() => send({ type: 'STOP' })}>
          Stop
        </button>
        <button type="button" onClick={() => send({ type: 'NEXT' })}>
          Next
        </button>
      </div>

      <div className="row">
        <label>
          Volume{' '}
          <input type="range" min={0} max={100} value={volume} onChange={(event) => setVolume(Number(event.target.value))} />
        </label>
        <span>Volume: {volume}</span>
      </div>

      <Playlist tracks={snapshot.context.tracks} currentIndex={snapshot.context.index} onSelect={() => undefined} />
    </section>
  );
}
