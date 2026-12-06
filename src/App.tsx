import type { ReactElement } from 'react';

import { ColorScheme, FontSize, NetworkStatus, NoteEditor, NotePreview } from './components/widgets';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Browser stores</h1>
      <NetworkStatus />
      <ColorScheme />
      <NoteEditor />
      <NotePreview />
      <FontSize />
    </main>
  );
}
