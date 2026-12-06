import type { CardForm } from '../api/payments';

export const MAX_ATTEMPTS = 3;

export type CheckoutState =
  | { status: 'editing'; form: CardForm; attempts: number }
  | { status: 'submitting'; form: CardForm; attempts: number }
  | { status: 'failed'; form: CardForm; attempts: number; error: string }
  | { status: 'paid'; receiptId: string }
  | { status: 'locked'; error: string };

export type CheckoutEvent =
  | { type: 'CHANGE'; field: keyof CardForm; value: string }
  | { type: 'SUBMIT' }
  | { type: 'CANCEL' }
  | { type: 'RESOLVED'; attempt: number; receiptId: string }
  | { type: 'REJECTED'; attempt: number; error: string }
  | { type: 'RETRY' }
  | { type: 'EDIT' }
  | { type: 'RESET' };

export type CheckoutStatus = CheckoutState['status'];
type StateOf<S extends CheckoutStatus> = Extract<CheckoutState, { status: S }>;
type EventOf<T extends CheckoutEvent['type']> = Extract<CheckoutEvent, { type: T }>;

// For every state: which events it accepts and what it turns into.
// An event that is missing from a state's row is ignored in that state.
export type TransitionTable = {
  [S in CheckoutStatus]: {
    [T in CheckoutEvent['type']]?: (state: StateOf<S>, event: EventOf<T>) => CheckoutState;
  };
};

export const initialCheckoutState: CheckoutState = {
  status: 'editing',
  form: { number: '', holder: '' },
  attempts: 0,
};

export function normalizeCard(form: CardForm): CardForm {
  return { number: form.number.replace(/\s+/g, ''), holder: form.holder.trim() };
}

export function isCardValid(form: CardForm): boolean {
  const card = normalizeCard(form);
  return /^\d{16}$/.test(card.number) && card.holder.length > 0;
}

export const transitions: TransitionTable = {
  editing: {
    CHANGE: (state, event) =>
      state.form[event.field] === event.value
        ? state
        : { ...state, form: { ...state.form, [event.field]: event.value } },
    SUBMIT: (state) =>
      isCardValid(state.form)
        ? { status: 'submitting', form: normalizeCard(state.form), attempts: state.attempts + 1 }
        : state,
  },
  submitting: {
    CANCEL: (state) => ({ status: 'editing', form: state.form, attempts: state.attempts }),
    RESOLVED: (state, event) =>
      event.attempt === state.attempts ? { status: 'paid', receiptId: event.receiptId } : state,
    REJECTED: (state, event) => {
      if (event.attempt !== state.attempts) return state;
      if (state.attempts >= MAX_ATTEMPTS) return { status: 'locked', error: event.error };
      return { status: 'failed', form: state.form, attempts: state.attempts, error: event.error };
    },
  },
  failed: {
    RETRY: (state) => ({ status: 'submitting', form: state.form, attempts: state.attempts + 1 }),
    EDIT: (state) => ({ status: 'editing', form: state.form, attempts: state.attempts }),
  },
  paid: {
    RESET: () => initialCheckoutState,
  },
  locked: {},
};

type AnyHandler = (state: CheckoutState, event: CheckoutEvent) => CheckoutState;

export function checkoutReducer(state: CheckoutState, event: CheckoutEvent): CheckoutState {
  // TypeScript cannot correlate state.status with the row type, hence the cast.
  const handler = transitions[state.status][event.type] as AnyHandler | undefined;
  return handler ? handler(state, event) : state;
}
