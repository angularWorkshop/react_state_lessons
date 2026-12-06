import type { ReactElement } from 'react';

import { UploadPanel } from './components/upload-panel';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Uploads</h1>
      <p className="muted">A file with "broken" in its name fails on the server.</p>
      <UploadPanel />
    </main>
  );
}
