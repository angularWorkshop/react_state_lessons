import type { ReactElement } from 'react';

import { SearchPanel } from './components/search-panel';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Product search</h1>
      <SearchPanel />
    </main>
  );
}
