import { createStore, Provider, type Store } from 'jotai';
import { useState, type ReactElement } from 'react';

import { NoteEditor } from './components/note-editor';
import { SettingsPanel } from './components/settings-panel';

type Props = { store?: Store };

export function App({ store }: Props): ReactElement {
  // One store per App, created once. Tests pass their own store to look inside it.
  const [appStore] = useState(() => store ?? createStore());

  return (
    <Provider store={appStore}>
      <main className="page">
        <h1>Jotai settings</h1>
        <SettingsPanel />
        <NoteEditor label="Today" initialText="Buy milk" />
        <NoteEditor label="Ideas" initialText="" />
      </main>
    </Provider>
  );
}
