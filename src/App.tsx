import type { ReactElement } from 'react';

import { ADAPTERS } from './adapters';
import { CartView } from './cart/cart-view';
import { CartRoot } from './cart/contract';

// The same UI three times, each on its own library and its own store.
export function App(): ReactElement {
  return (
    <main className="page">
      <h1>One cart, three stores</h1>
      {ADAPTERS.map((adapter) => (
        <section key={adapter.name} aria-label={adapter.name}>
          <h2>{adapter.name}</h2>
          <CartRoot adapter={adapter}>
            <CartView />
          </CartRoot>
        </section>
      ))}
    </main>
  );
}
