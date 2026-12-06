import type { ReactElement } from 'react';

import { Cart } from './components/cart';

export function App(): ReactElement {
  return (
    <main className="page">
      <Cart />
    </main>
  );
}
