import type { ReactElement } from 'react';

import { OrderForm } from './components/order-form';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>New order</h1>
      <OrderForm />
    </main>
  );
}
