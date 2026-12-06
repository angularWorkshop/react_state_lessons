import type { ReactElement } from 'react';

import { Checklist } from './components/checklist';

export function App(): ReactElement {
  return (
    <main className="page">
      <Checklist />
    </main>
  );
}
