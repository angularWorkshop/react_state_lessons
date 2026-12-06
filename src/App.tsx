import type { ReactElement } from 'react';

import { Catalog } from './components/catalog';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Catalog</h1>
      <Catalog />
    </main>
  );
}
