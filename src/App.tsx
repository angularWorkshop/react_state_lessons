import type { ReactElement } from 'react';

import { chargeCard } from './api/payments';
import { CheckoutForm } from './components/checkout-form';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Checkout</h1>
      <p className="muted">Any 16 digits work. A card ending with 0000 is declined.</p>
      <CheckoutForm charge={chargeCard} />
    </main>
  );
}
