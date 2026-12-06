import type { ReactElement } from 'react';

import { Playlist } from './components/playlist';

export function App(): ReactElement {
  return (
    <main className="page">
      <Playlist />
    </main>
  );
}
