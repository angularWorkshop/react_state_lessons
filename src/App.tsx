import type { ReactElement } from 'react';

import { CheckoutForm } from './checkout/checkout-form';
import { CheckoutProvider, initialCheckout } from './checkout/checkout-store';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Checkout</h1>
      <CheckoutProvider initialState={initialCheckout}>
        <CheckoutForm />
      </CheckoutProvider>
    </main>
  );
}
