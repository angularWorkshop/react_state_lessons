import { useMemo } from 'react';

import { createContextStore } from '../lib/context-store';

export type CheckoutField = 'name' | 'email' | 'address';

export interface CheckoutState {
  name: string;
  email: string;
  address: string;
  subtotal: number;
  promoCode: string;
  discount: number; // percent, 0–100
  promoError: string | null;
}

export const initialCheckout: CheckoutState = {
  name: '',
  email: '',
  address: '',
  subtotal: 120,
  promoCode: '',
  discount: 0,
  promoError: null,
};

export const PROMO_CODES: Record<string, number> = {
  SAVE10: 10,
  HALF: 50,
};

const checkout = createContextStore<CheckoutState>('Checkout');

export const CheckoutProvider = checkout.Provider;
export const useCheckout = checkout.useStoreSelector;
export const useCheckoutApi = checkout.useStoreApi;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function selectIsValid(state: CheckoutState): boolean {
  return state.name.trim() !== '' && EMAIL.test(state.email.trim()) && state.address.trim().length >= 5;
}

export function selectTotal(state: CheckoutState): number {
  // Work in cents to avoid 107.99999999.
  return Math.round(state.subtotal * (100 - state.discount)) / 100;
}

export interface CheckoutActions {
  setField: (field: CheckoutField, value: string) => void;
  applyPromo: (code: string) => void;
  reset: () => void;
}

export function useCheckoutActions(): CheckoutActions {
  const store = useCheckoutApi();

  // The store never changes, so the actions object is created once per provider.
  return useMemo<CheckoutActions>(
    () => ({
      setField: (field, value) => {
        store.setState({ [field]: value } as Pick<CheckoutState, CheckoutField>);
      },

      applyPromo: (code) => {
        const normalized = code.trim().toUpperCase();

        if (normalized === '') {
          store.setState({ promoCode: '', discount: 0, promoError: null });
          return;
        }

        const discount = PROMO_CODES[normalized];
        if (discount === undefined) {
          store.setState({ promoCode: '', discount: 0, promoError: 'Unknown promo code' });
          return;
        }

        store.setState({ promoCode: normalized, discount, promoError: null });
      },

      reset: () => {
        store.setState(store.getInitialState());
      },
    }),
    [store],
  );
}
