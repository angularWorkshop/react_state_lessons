import type { ReactElement } from 'react';

import { SearchPanel } from './components/search-panel';
import { installDemoBackend } from './server/products-backend';

if (import.meta.env.MODE !== 'test') installDemoBackend();

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Product search</h1>
      <SearchPanel />
    </main>
  );
}
