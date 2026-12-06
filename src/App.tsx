import type { ReactElement } from 'react';

import { Directory } from './components/directory';
import { Header } from './components/header';
import { Footer, InboxSimulator, Sidebar } from './components/layout';
import { AppStateProvider } from './state/app-state';
import { SearchProvider } from './state/search';

export function App(): ReactElement {
  return (
    <AppStateProvider>
      <main className="page">
        <Header />
        <div className="row">
          <Sidebar />
          {/* Only the directory needs the query, so the provider wraps only the directory. */}
          <SearchProvider>
            <Directory />
          </SearchProvider>
        </div>
        <InboxSimulator />
      </main>
      <Footer />
    </AppStateProvider>
  );
}
