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

export function selectIsValid(_state: CheckoutState): boolean {
  // TODO: valid when the trimmed name is not empty, the trimmed email looks like a@b.c
  // and the trimmed address has at least 5 characters
  return false;
}

export function selectTotal(state: CheckoutState): number {
  // TODO: subtract `discount` percent from `subtotal` and round to cents (19.99 - 10% = 17.99)
  return state.subtotal;
}

export interface CheckoutActions {
  setField: (field: CheckoutField, value: string) => void;
  applyPromo: (code: string) => void;
  reset: () => void;
}

export function useCheckoutActions(): CheckoutActions {
  const store = useCheckoutApi();

  // TODO: the actions object must be the same on every render (memoize it on the store).
  return {
    setField: (field, value) => {
      store.setState({ [field]: value } as Pick<CheckoutState, CheckoutField>);
    },

    applyPromo: (_code) => {
      // TODO: trim and upper-case the code.
      //   empty            → promoCode '', discount 0, promoError null
      //   unknown          → promoCode '', discount 0, promoError 'Unknown promo code'
      //   from PROMO_CODES → promoCode (normalized), discount, promoError null
    },

    reset: () => {
      // TODO: go back to the initialState this provider was created with (store.getInitialState())
    },
  };
}
