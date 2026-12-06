import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore, type AppStore } from './app/store';
import { SaveStatus } from './features/autosave/save-status';
import { EditorPage } from './features/editor/editor-page';

export function App({ store: providedStore }: { store?: AppStore }): ReactElement {
  const [store] = useState(() => providedStore ?? makeStore());

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Autosaving editor</h1>
        <EditorPage />
        <SaveStatus />
      </main>
    </Provider>
  );
}
