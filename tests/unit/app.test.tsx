import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';

import type { CardForm, ChargeFn, ChargeResult } from '../../src/api/payments';
import {
  checkoutReducer,
  initialCheckoutState,
  transitions,
  type CheckoutEvent,
  type CheckoutState,
} from '../../src/checkout/checkout-machine';
import { useCheckout } from '../../src/checkout/use-checkout';
import { CheckoutForm } from '../../src/components/checkout-form';

type Call = {
  form: CardForm;
  signal: AbortSignal;
  resolve: (result: ChargeResult) => void;
  reject: (error: Error) => void;
};

function createGateway() {
  const calls: Call[] = [];
  const charge = vi.fn<ChargeFn>(
    (form, signal) =>
      new Promise<ChargeResult>((resolvePromise, rejectPromise) => {
        calls.push({ form, signal, resolve: resolvePromise, reject: rejectPromise });
      }),
  );
  return { charge, calls };
}

const VALID: CardForm = { number: '4242 4242 4242 4242', holder: '  Ada Lovelace ' };

const run = (state: CheckoutState, ...events: CheckoutEvent[]) => events.reduce(checkoutReducer, state);

const filled = () =>
  run(
    initialCheckoutState,
    { type: 'CHANGE', field: 'number', value: VALID.number },
    { type: 'CHANGE', field: 'holder', value: VALID.holder },
  );

const submitting = () => run(filled(), { type: 'SUBMIT' });

const typeCard = (card: CardForm) => {
  fireEvent.change(screen.getByRole('textbox', { name: 'Card number' }), { target: { value: card.number } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Card holder' }), { target: { value: card.holder } });
};

describe('checkoutReducer', () => {
  it('starts in editing and lets only a valid card through SUBMIT', () => {
    expect(initialCheckoutState).toEqual({ status: 'editing', form: { number: '', holder: '' }, attempts: 0 });

    const short = run(
      initialCheckoutState,
      { type: 'CHANGE', field: 'number', value: '4242 4242 4242 424' },
      { type: 'CHANGE', field: 'holder', value: 'Ada' },
    );
    expect(checkoutReducer(short, { type: 'SUBMIT' })).toBe(short);

    const noHolder = run(filled(), { type: 'CHANGE', field: 'holder', value: '   ' });
    expect(checkoutReducer(noHolder, { type: 'SUBMIT' })).toBe(noHolder);

    expect(submitting()).toEqual({
      status: 'submitting',
      form: { number: '4242424242424242', holder: 'Ada Lovelace' },
      attempts: 1,
    });
  });

  it('returns the same object for events the current state does not accept', () => {
    const editing = filled();
    const inFlight = submitting();
    const failed = run(inFlight, { type: 'REJECTED', attempt: 1, error: 'Declined' });
    const paid = run(inFlight, { type: 'RESOLVED', attempt: 1, receiptId: 'R-1' });
    const locked: CheckoutState = { status: 'locked', error: 'Declined' };

    const cases: Array<[CheckoutState, CheckoutEvent]> = [
      [editing, { type: 'CANCEL' }],
      [editing, { type: 'RETRY' }],
      [editing, { type: 'RESOLVED', attempt: 0, receiptId: 'R-0' }],
      [editing, { type: 'CHANGE', field: 'holder', value: VALID.holder }],
      [inFlight, { type: 'CHANGE', field: 'number', value: '1111' }],
      [inFlight, { type: 'SUBMIT' }],
      [inFlight, { type: 'RESET' }],
      [failed, { type: 'SUBMIT' }],
      [failed, { type: 'CANCEL' }],
      [paid, { type: 'SUBMIT' }],
      [paid, { type: 'RETRY' }],
      [locked, { type: 'RESET' }],
      [locked, { type: 'RETRY' }],
      [locked, { type: 'EDIT' }],
    ];
    for (const [state, event] of cases) {
      expect(checkoutReducer(state, event), `${state.status} + ${event.type}`).toBe(state);
    }
  });

  it('describes transitions as a table with a row for every state', () => {
    expect(Object.keys(transitions).sort()).toEqual(['editing', 'failed', 'locked', 'paid', 'submitting']);
    expect(Object.keys(transitions.locked)).toEqual([]);
    expect(Object.keys(transitions.paid)).toEqual(['RESET']);
  });

  it('ignores answers that belong to an older attempt', () => {
    const second = run(
      submitting(),
      { type: 'REJECTED', attempt: 1, error: 'Timeout' },
      { type: 'RETRY' },
    );
    expect(second).toMatchObject({ status: 'submitting', attempts: 2 });

    expect(checkoutReducer(second, { type: 'RESOLVED', attempt: 1, receiptId: 'R-old' })).toBe(second);
    expect(checkoutReducer(second, { type: 'REJECTED', attempt: 1, error: 'Old' })).toBe(second);
    expect(checkoutReducer(second, { type: 'RESOLVED', attempt: 2, receiptId: 'R-2' })).toEqual({
      status: 'paid',
      receiptId: 'R-2',
    });
  });

  it('counts attempts across edits and locks after the third failure', () => {
    const failed = run(submitting(), { type: 'REJECTED', attempt: 1, error: 'Declined' });
    expect(failed).toEqual({
      status: 'failed',
      form: { number: '4242424242424242', holder: 'Ada Lovelace' },
      attempts: 1,
      error: 'Declined',
    });

    const edited = run(failed, { type: 'EDIT' });
    expect(edited).toEqual({
      status: 'editing',
      form: { number: '4242424242424242', holder: 'Ada Lovelace' },
      attempts: 1,
    });

    const third = run(
      edited,
      { type: 'SUBMIT' },
      { type: 'REJECTED', attempt: 2, error: 'Declined' },
      { type: 'RETRY' },
    );
    expect(third).toMatchObject({ status: 'submitting', attempts: 3 });
    expect(run(third, { type: 'REJECTED', attempt: 3, error: 'Card blocked' })).toEqual({
      status: 'locked',
      error: 'Card blocked',
    });
  });
});

describe('useCheckout', () => {
  it('starts exactly one request: a repeated SUBMIT or an ignored event does not restart it', () => {
    const { charge, calls } = createGateway();
    const { result } = renderHook(() => useCheckout(charge));

    act(() => {
      result.current.send({ type: 'CHANGE', field: 'number', value: VALID.number });
      result.current.send({ type: 'CHANGE', field: 'holder', value: VALID.holder });
    });
    act(() => result.current.send({ type: 'SUBMIT' }));
    act(() => result.current.send({ type: 'SUBMIT' }));
    act(() => result.current.send({ type: 'CHANGE', field: 'holder', value: 'Someone else' }));

    expect(result.current.state.status).toBe('submitting');
    expect(charge).toHaveBeenCalledTimes(1);
    expect(calls[0]!.form).toEqual({ number: '4242424242424242', holder: 'Ada Lovelace' });
    expect(calls[0]!.signal.aborted).toBe(false);
  });

  it('keeps the running request when the parent passes a new charge function, and uses the new one next time', async () => {
    const first = createGateway();
    const second = createGateway();
    const { result, rerender } = renderHook(({ charge }) => useCheckout(charge), {
      initialProps: { charge: first.charge },
    });

    act(() => {
      result.current.send({ type: 'CHANGE', field: 'number', value: VALID.number });
      result.current.send({ type: 'CHANGE', field: 'holder', value: VALID.holder });
    });
    act(() => result.current.send({ type: 'SUBMIT' }));
    rerender({ charge: second.charge });

    expect(first.charge).toHaveBeenCalledTimes(1);
    expect(first.calls[0]!.signal.aborted).toBe(false);
    expect(second.charge).not.toHaveBeenCalled();

    await act(async () => first.calls[0]!.reject(new Error('Declined')));
    act(() => result.current.send({ type: 'RETRY' }));
    expect(first.charge).toHaveBeenCalledTimes(1);
    expect(second.charge).toHaveBeenCalledTimes(1);
  });

  it('ignores a late answer from a cancelled request', async () => {
    const { charge, calls } = createGateway();
    const { result } = renderHook(() => useCheckout(charge));

    act(() => {
      result.current.send({ type: 'CHANGE', field: 'number', value: VALID.number });
      result.current.send({ type: 'CHANGE', field: 'holder', value: VALID.holder });
    });
    act(() => result.current.send({ type: 'SUBMIT' }));
    act(() => result.current.send({ type: 'CANCEL' }));
    expect(calls[0]!.signal.aborted).toBe(true);

    act(() => result.current.send({ type: 'SUBMIT' }));
    await act(async () => calls[0]!.resolve({ receiptId: 'R-stale' }));
    expect(result.current.state).toMatchObject({ status: 'submitting', attempts: 2 });

    await act(async () => calls[1]!.resolve({ receiptId: 'R-2' }));
    expect(result.current.state).toEqual({ status: 'paid', receiptId: 'R-2' });
  });
});

describe('CheckoutForm', () => {
  it('keeps Pay disabled for an invalid card and does not charge on Enter', () => {
    const { charge } = createGateway();
    render(<CheckoutForm charge={charge} />);

    expect(screen.getByRole('button', { name: 'Pay' })).toBeDisabled();
    typeCard({ number: '4242', holder: 'Ada' });
    fireEvent.submit(screen.getByRole('form', { name: 'Payment' }));
    expect(charge).not.toHaveBeenCalled();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    typeCard(VALID);
    expect(screen.getByRole('button', { name: 'Pay' })).toBeEnabled();
  });

  it('pays: shows progress, then the receipt, and starts over on "New payment"', async () => {
    const { charge, calls } = createGateway();
    render(<CheckoutForm charge={charge} />);

    typeCard(VALID);
    fireEvent.click(screen.getByRole('button', { name: 'Pay' }));
    expect(screen.getByRole('status')).toHaveTextContent('Processing payment (attempt 1 of 3)');
    expect(screen.queryByRole('button', { name: 'Pay' })).not.toBeInTheDocument();

    await act(async () => calls[0]!.resolve({ receiptId: 'R-77' }));
    expect(screen.getByRole('status')).toHaveTextContent('Payment complete. Receipt: R-77');

    fireEvent.click(screen.getByRole('button', { name: 'New payment' }));
    expect(screen.getByRole('textbox', { name: 'Card number' })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: 'Card holder' })).toHaveValue('');
  });

  it('Cancel aborts the request and returns to the filled form', () => {
    const { charge, calls } = createGateway();
    render(<CheckoutForm charge={charge} />);

    typeCard(VALID);
    fireEvent.click(screen.getByRole('button', { name: 'Pay' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(calls[0]!.signal.aborted).toBe(true);
    expect(screen.getByRole('textbox', { name: 'Card number' })).toHaveValue('4242424242424242');
    expect(screen.getByRole('textbox', { name: 'Card holder' })).toHaveValue('Ada Lovelace');
    expect(screen.getByText('Attempts left: 2')).toBeInTheDocument();
  });

  it('shows the error, retries, and locks after three failed attempts', async () => {
    const { charge, calls } = createGateway();
    render(<CheckoutForm charge={charge} />);

    typeCard(VALID);
    fireEvent.click(screen.getByRole('button', { name: 'Pay' }));
    await act(async () => calls[0]!.reject(new Error('Card declined')));
    expect(screen.getByRole('alert')).toHaveTextContent('Card declined');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByText('Attempts left: 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(screen.getByRole('status')).toHaveTextContent('Processing payment (attempt 2 of 3)');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await act(async () => calls[1]!.reject(new Error('Card declined')));

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await act(async () => calls[2]!.reject(new Error('Insufficient funds')));

    expect(screen.getByRole('alert')).toHaveTextContent('Too many failed attempts. Last error: Insufficient funds');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(charge).toHaveBeenCalledTimes(3);
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('keeps one status instead of boolean flags and renders by status', () => {
    for (const file of ['src/checkout/checkout-machine.ts', 'src/checkout/use-checkout.ts', 'src/components/checkout-form.tsx']) {
      expect(read(file)).not.toMatch(/\bis(Loading|Submitting|Error|Paid|Success)\b/);
    }
    expect(read('src/components/checkout-form.tsx')).toMatch(/switch\s*\(\s*state\.status\s*\)/);
    expect(read('src/checkout/use-checkout.ts')).toMatch(/new AbortController\(/);
  });
});
