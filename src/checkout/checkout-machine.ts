// TODO: опиши оплату как конечный автомат.
// - заполни таблицу transitions: для каждого состояния — какие события оно принимает и во что переходит;
// - guards: SUBMIT пропускает только валидную карту, ответы от старой попытки игнорируются,
//   третья неудачная попытка ведёт в locked;
// - checkoutReducer ищет обработчик в таблице и возвращает тот же объект, если события там нет.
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
  // TODO: 16 цифр после удаления пробелов и непустой владелец
  return form.number.length > 0;
}

export const transitions: TransitionTable = {
  editing: {
    CHANGE: (state, event) => ({ ...state, form: { ...state.form, [event.field]: event.value } }),
    // TODO: SUBMIT
  },
  submitting: {
    // TODO: CANCEL, RESOLVED, REJECTED
  },
  failed: {
    // TODO: RETRY, EDIT
  },
  paid: {
    // TODO: RESET
  },
  locked: {},
};

export function checkoutReducer(state: CheckoutState, event: CheckoutEvent): CheckoutState {
  // TODO: найди обработчик в transitions[state.status][event.type]
  void event;
  return state;
}
