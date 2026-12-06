import type { ReactElement } from 'react';

import { Player } from './components/player';
import { demoTracks } from './data/tracks';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Player</h1>
      <Player tracks={demoTracks} />
    </main>
  );
}
