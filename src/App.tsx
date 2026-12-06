import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore, type AppStore } from './app/store';
import { NotesList } from './features/notes/notes-list';
import { SearchPanel } from './features/notes/search-panel';

export function App({ store: providedStore }: { store?: AppStore }): ReactElement {
  const [store] = useState(() => providedStore ?? makeStore());

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Notes</h1>
        <SearchPanel />
        <NotesList />
      </main>
    </Provider>
  );
}
