// TODO: отрисуй каждое состояние автомата через switch (state.status).
// Форму уже можно заполнить; остальные состояния пока ничего не показывают.
import type { ReactElement } from 'react';

import type { ChargeFn } from '../api/payments';
import { useCheckout } from '../checkout/use-checkout';

export function CheckoutForm({ charge }: { charge: ChargeFn }): ReactElement | null {
  const { state, send } = useCheckout(charge);

  if (state.status !== 'editing') {
    // TODO: submitting, failed, paid, locked
    return null;
  }

  return (
    <form
      aria-label="Payment"
      onSubmit={(event) => {
        event.preventDefault();
        send({ type: 'SUBMIT' });
      }}
    >
      <div className="row">
        <label>
          Card number{' '}
          <input
            value={state.form.number}
            onChange={(event) => send({ type: 'CHANGE', field: 'number', value: event.target.value })}
          />
        </label>
        <label>
          Card holder{' '}
          <input
            value={state.form.holder}
            onChange={(event) => send({ type: 'CHANGE', field: 'holder', value: event.target.value })}
          />
        </label>
      </div>
      <button type="submit">Pay</button>
    </form>
  );
}
