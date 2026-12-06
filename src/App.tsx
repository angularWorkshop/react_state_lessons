import type { ReactElement } from 'react';

import { NowPlaying } from './components/now-playing';
import { Playlist } from './components/playlist';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Zustand player</h1>
      <NowPlaying />
      <Playlist />
    </main>
  );
}
