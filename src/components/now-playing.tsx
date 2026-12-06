import type { ReactElement } from 'react';

import { usePlayerStore } from '../store/player-store';

export function NowPlaying(): ReactElement {
  const title = usePlayerStore((state) => state.tracks.find((track) => track.id === state.currentId)?.title);
  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);
  const next = usePlayerStore((state) => state.next);
  const prev = usePlayerStore((state) => state.prev);
  const setVolume = usePlayerStore((state) => state.setVolume);
  const toggleMute = usePlayerStore((state) => state.toggleMute);

  return (
    <section>
      <p>{title ? `Now playing: ${title}` : 'Nothing is playing'}</p>
      <div className="row">
        <button type="button" onClick={prev}>
          Prev
        </button>
        <button type="button" onClick={next}>
          Next
        </button>
        <button type="button" onClick={toggleMute}>
          {muted ? 'Unmute' : 'Mute'}
        </button>
      </div>
      <div className="row">
        <input
          type="range"
          aria-label="Volume"
          min={0}
          max={100}
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
        />
        <span>{muted ? 'Volume: muted' : `Volume: ${volume}`}</span>
      </div>
    </section>
  );
}
