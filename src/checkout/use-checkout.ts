import { useEffect, useLayoutEffect, useReducer, useRef } from 'react';

import type { ChargeFn } from '../api/payments';
import { checkoutReducer, initialCheckoutState } from './checkout-machine';

export function useCheckout(charge: ChargeFn) {
  const [state, send] = useReducer(checkoutReducer, initialCheckoutState);

  // The latest charge function, so a new inline function from the parent does not restart the request.
  const chargeRef = useRef(charge);
  useLayoutEffect(() => {
    chargeRef.current = charge;
  });

  useEffect(() => {
    if (state.status !== 'submitting') return;

    const controller = new AbortController();
    const attempt = state.attempts;

    chargeRef.current(state.form, controller.signal).then(
      (result) => {
        if (!controller.signal.aborted) send({ type: 'RESOLVED', attempt, receiptId: result.receiptId });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        send({ type: 'REJECTED', attempt, error: error instanceof Error ? error.message : 'Payment failed' });
      },
    );

    // Leaving "submitting" (cancel, success, failure) aborts the request.
    return () => controller.abort();
  }, [state]);

  return { state, send };
}
