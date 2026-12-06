import type { ReactElement } from 'react';

import type { ChargeFn } from '../api/payments';
import { MAX_ATTEMPTS, isCardValid } from '../checkout/checkout-machine';
import { useCheckout } from '../checkout/use-checkout';

function assertNever(value: never): never {
  throw new Error(`Unhandled state: ${JSON.stringify(value)}`);
}

export function CheckoutForm({ charge }: { charge: ChargeFn }): ReactElement {
  const { state, send } = useCheckout(charge);

  switch (state.status) {
    case 'editing':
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
          {state.attempts > 0 && <p className="muted">Attempts left: {MAX_ATTEMPTS - state.attempts}</p>}
          <button type="submit" disabled={!isCardValid(state.form)}>
            Pay
          </button>
        </form>
      );

    case 'submitting':
      return (
        <section className="row">
          <p role="status">
            Processing payment (attempt {state.attempts} of {MAX_ATTEMPTS})
          </p>
          <button type="button" onClick={() => send({ type: 'CANCEL' })}>
            Cancel
          </button>
        </section>
      );

    case 'failed':
      return (
        <section>
          <p role="alert" className="error">
            {state.error}
          </p>
          <p className="muted">Attempts left: {MAX_ATTEMPTS - state.attempts}</p>
          <div className="row">
            <button type="button" onClick={() => send({ type: 'RETRY' })}>
              Retry
            </button>
            <button type="button" onClick={() => send({ type: 'EDIT' })}>
              Edit card
            </button>
          </div>
        </section>
      );

    case 'paid':
      return (
        <section className="row">
          <p role="status">Payment complete. Receipt: {state.receiptId}</p>
          <button type="button" onClick={() => send({ type: 'RESET' })}>
            New payment
          </button>
        </section>
      );

    case 'locked':
      return (
        <p role="alert" className="error">
          Too many failed attempts. Last error: {state.error}
        </p>
      );

    default:
      return assertNever(state);
  }
}
