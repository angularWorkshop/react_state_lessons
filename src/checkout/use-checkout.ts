// TODO: побочные эффекты живут здесь, а не в редьюсере.
// Пока состояние — submitting, нужен ровно один запрос к charge на попытку.
// Ушли из submitting — запрос отменяется. Новая функция charge от родителя не должна перезапускать запрос.
import { useReducer } from 'react';

import type { ChargeFn } from '../api/payments';
import { checkoutReducer, initialCheckoutState } from './checkout-machine';

export function useCheckout(charge: ChargeFn) {
  const [state, send] = useReducer(checkoutReducer, initialCheckoutState);

  // TODO: эффект, который вызывает charge и отправляет RESOLVED / REJECTED с номером попытки
  void charge;

  return { state, send };
}
