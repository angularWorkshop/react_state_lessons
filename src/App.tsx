import { Provider, type Store } from 'jotai';
import type { ReactElement } from 'react';

import { NoteEditor } from './components/note-editor';
import { SettingsPanel } from './components/settings-panel';

type Props = { store?: Store };

// TODO: use the store from props; without it, create one with createStore() exactly once
// (not on every render) and give it to the Provider.
export function App({ store }: Props): ReactElement {
  void store;

  return (
    <Provider>
      <main className="page">
        <h1>Jotai settings</h1>
        <SettingsPanel />
        <NoteEditor label="Today" initialText="Buy milk" />
        <NoteEditor label="Ideas" initialText="" />
      </main>
    </Provider>
  );
}
