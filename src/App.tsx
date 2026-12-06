import type { ReactElement } from 'react';

import { Messenger } from './components/messenger';
import { SettingsPanel } from './components/settings-panel';

export function App(): ReactElement {
  return (
    <main className="page">
      <Messenger />
      <SettingsPanel />
    </main>
  );
}
