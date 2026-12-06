import type { ReactElement } from 'react';

import type { Track } from '../machines/player-machine';

type PlaylistProps = {
  tracks: Track[];
  currentIndex: number | null;
  onSelect: (index: number) => void;
};

export function Playlist({ tracks, currentIndex, onSelect }: PlaylistProps): ReactElement {
  if (tracks.length === 0) {
    return <p className="muted">Playlist is empty</p>;
  }

  return (
    <ol aria-label="Playlist">
      {tracks.map((track, index) => (
        <li key={track.id}>
          <button
            type="button"
            aria-current={index === currentIndex ? 'true' : undefined}
            onClick={() => onSelect(index)}
          >
            {track.title}
          </button>
        </li>
      ))}
    </ol>
  );
}
