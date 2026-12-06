import type { ReactElement } from 'react';

import { SearchPage } from './components/search-page';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>City search</h1>
      <SearchPage />
    </main>
  );
}
