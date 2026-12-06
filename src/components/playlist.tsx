// TODO: отметь текущий трек через aria-current, запускай трек по клику
// и покажи «Playlist is empty», если треков нет.
import type { ReactElement } from 'react';

import type { Track } from '../machines/player-machine';

type PlaylistProps = {
  tracks: Track[];
  currentIndex: number | null;
  onSelect: (index: number) => void;
};

export function Playlist({ tracks }: PlaylistProps): ReactElement {
  return (
    <ol aria-label="Playlist">
      {tracks.map((track) => (
        <li key={track.id}>
          <button type="button">{track.title}</button>
        </li>
      ))}
    </ol>
  );
}
