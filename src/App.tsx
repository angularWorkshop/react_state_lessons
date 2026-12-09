import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { SearchPage } from './features/search/search-page';
import { installDemoBackend } from './server/repos-backend';

if (import.meta.env.MODE !== 'test') installDemoBackend();

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Repository search</h1>
        <SearchPage />
      </main>
    </Provider>
  );
}
