// TODO: part of the re-render storm starts here. See the note in src/state/app-state.tsx.
import { useState, type ReactElement } from 'react';

import { Directory } from './components/directory';
import { Header } from './components/header';
import { Footer, InboxSimulator, Sidebar } from './components/layout';
import { AppStateProvider } from './state/app-state';
import { SearchProvider } from './state/search';

export function App(): ReactElement {
  const [query, setQuery] = useState('');

  return (
    <>
      <AppStateProvider>
        <SearchProvider query={query} onQueryChange={setQuery}>
          <main className="page">
            <Header />
            <div className="row">
              <Sidebar />
              <Directory />
            </div>
            <InboxSimulator />
          </main>
        </SearchProvider>
      </AppStateProvider>
      <Footer />
    </>
  );
}
