import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState, type ReactElement, type ReactNode } from 'react';

import { App } from '../../src/App';
import { CheckoutForm, TextField } from '../../src/checkout/checkout-form';
import {
  CheckoutProvider,
  initialCheckout,
  selectIsValid,
  selectTotal,
  useCheckout,
  useCheckoutActions,
  useCheckoutApi,
  type CheckoutActions,
  type CheckoutField,
  type CheckoutState,
} from '../../src/checkout/checkout-store';
import { getRenderCount, resetRenderCounts } from '../../src/debug/render-counter';
import type { Store } from '../../src/lib/create-store';
import { shallowEqual } from '../../src/lib/shallow';

beforeEach(() => {
  resetRenderCounts();
});

const field = (name: string) => screen.getByRole('textbox', { name });
const type = (name: string, value: string) => fireEvent.change(field(name), { target: { value } });

function fillValidForm(): void {
  type('Name', 'Ann');
  type('Email', 'ann@example.com');
  type('Address', 'Main st. 1');
}

describe('Context selectors — checkout UI', () => {
  it('updates fields and the summary as the user types', () => {
    render(<App />);

    expect(screen.getByText('Total: $120.00')).toBeInTheDocument();
    expect(screen.getByText('Fill in name, email and address')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pay' })).toBeDisabled();

    fillValidForm();

    expect(field('Name')).toHaveValue('Ann');
    expect(screen.getByText('Ready to pay')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pay' })).toBeEnabled();
  });

  it('applies promo codes: trimmed, case-insensitive, unknown and empty', () => {
    render(<App />);
    const promo = screen.getByRole('textbox', { name: 'Promo code' });
    const apply = screen.getByRole('button', { name: 'Apply' });

    fireEvent.change(promo, { target: { value: '  save10 ' } });
    fireEvent.click(apply);
    expect(screen.getByText('Total: $108.00')).toBeInTheDocument();
    expect(screen.getByText('Promo SAVE10: -10%')).toBeInTheDocument();

    fireEvent.change(promo, { target: { value: 'FREE' } });
    fireEvent.click(apply);
    expect(screen.getByRole('alert')).toHaveTextContent('Unknown promo code');
    expect(screen.getByText('Total: $120.00')).toBeInTheDocument();

    fireEvent.change(promo, { target: { value: '   ' } });
    fireEvent.click(apply);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Total: $120.00')).toBeInTheDocument();
  });

  it('reset restores the initialState of this provider', () => {
    render(
      <CheckoutProvider initialState={{ ...initialCheckout, name: 'Preset' }}>
        <CheckoutForm />
      </CheckoutProvider>,
    );

    type('Name', 'Changed');
    fireEvent.change(screen.getByRole('textbox', { name: 'Promo code' }), { target: { value: 'half' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(screen.getByText('Total: $60.00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));

    expect(field('Name')).toHaveValue('Preset');
    expect(screen.getByText('Total: $120.00')).toBeInTheDocument();
  });
});

describe('Context selectors — pure selectors', () => {
  const base: CheckoutState = { ...initialCheckout, name: 'Ann', email: 'ann@example.com', address: 'Main st. 1' };

  it('selectIsValid checks trimmed name, email format and address length', () => {
    expect(selectIsValid(base)).toBe(true);
    expect(selectIsValid({ ...base, name: '   ' })).toBe(false);
    expect(selectIsValid({ ...base, email: 'ann@example' })).toBe(false);
    expect(selectIsValid({ ...base, email: ' ann@example.com ' })).toBe(true);
    expect(selectIsValid({ ...base, address: ' Main ' })).toBe(false);
  });

  it('selectTotal applies the discount and rounds to cents', () => {
    expect(selectTotal(base)).toBe(120);
    expect(selectTotal({ ...base, discount: 10 })).toBe(108);
    expect(selectTotal({ ...base, subtotal: 19.99, discount: 10 })).toBe(17.99);
  });
});

describe('Context selectors — store in context', () => {
  it('throws a clear error outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const message = 'Checkout store is missing: wrap the tree in <CheckoutProvider>';

    expect(() => render(<TextField name="name" />)).toThrow(message);

    function ActionsOnly(): ReactElement {
      useCheckoutActions();
      return <span />;
    }
    expect(() => render(<ActionsOnly />)).toThrow(message);
  });

  it('useCheckoutApi and useCheckoutActions return the same objects on every render', () => {
    const apis: Store<CheckoutState>[] = [];
    const actions: CheckoutActions[] = [];

    function Probe(): ReactElement {
      const name = useCheckout((state) => state.name);
      apis.push(useCheckoutApi());
      actions.push(useCheckoutActions());
      return <span>{name}</span>;
    }

    render(
      <CheckoutProvider initialState={initialCheckout}>
        <Probe />
      </CheckoutProvider>,
    );
    act(() => actions[0]!.setField('name', 'A'));
    act(() => actions[0]!.setField('name', 'Ab'));

    expect(screen.getByText('Ab')).toBeInTheDocument();
    expect(apis.length).toBeGreaterThanOrEqual(3);
    expect(new Set(apis).size).toBe(1);
    expect(new Set(actions).size).toBe(1);
  });

  it('a parent re-render with a new initialState keeps the store and does not re-render consumers', () => {
    function Host({ children }: { children: ReactNode }): ReactElement {
      const [tick, setTick] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setTick((value) => value + 1)}>
            Re-render host
          </button>
          <CheckoutProvider initialState={{ ...initialCheckout, name: `Host ${tick}` }}>{children}</CheckoutProvider>
        </>
      );
    }

    render(
      <Host>
        <TextField name="name" />
      </Host>,
    );
    expect(field('Name')).toHaveValue('Host 0');
    type('Name', 'Bob');
    const before = getRenderCount('field:name');

    fireEvent.click(screen.getByRole('button', { name: 'Re-render host' }));
    fireEvent.click(screen.getByRole('button', { name: 'Re-render host' }));

    expect(field('Name')).toHaveValue('Bob');
    expect(getRenderCount('field:name')).toBe(before);
  });

  it('keeps two providers isolated', () => {
    render(
      <>
        <CheckoutProvider initialState={{ ...initialCheckout, name: 'First' }}>
          <TextField name="name" />
        </CheckoutProvider>
        <CheckoutProvider initialState={{ ...initialCheckout, name: 'Second' }}>
          <TextField name="name" />
        </CheckoutProvider>
      </>,
    );
    const [first, second] = screen.getAllByRole('textbox', { name: 'Name' });

    fireEvent.change(first!, { target: { value: 'Changed' } });

    expect(first).toHaveValue('Changed');
    expect(second).toHaveValue('Second');
  });
});

describe('Context selectors — selective subscriptions', () => {
  it('typing in Name re-renders only the Name field', () => {
    render(<App />);
    const counts = () => ['field:email', 'field:address', 'promo', 'reset'].map(getRenderCount);
    const before = counts();
    const nameBefore = getRenderCount('field:name');

    type('Name', 'A');
    type('Name', 'An');

    expect(getRenderCount('field:name')).toBe(nameBefore + 2);
    expect(counts()).toEqual(before);
  });

  it('Summary re-renders only when total or validity changes', () => {
    render(<App />);
    const mounted = getRenderCount('summary');

    type('Name', 'A');
    type('Name', 'Ann');
    type('Email', 'ann@example.com');
    expect(getRenderCount('summary')).toBe(mounted);

    type('Address', 'Main st. 1');
    expect(getRenderCount('summary')).toBe(mounted + 1);
    expect(screen.getByText('Ready to pay')).toBeInTheDocument();

    type('Address', 'Main st. 12');
    expect(getRenderCount('summary')).toBe(mounted + 1);
  });

  it('an object selector with shallowEqual keeps the same reference', () => {
    const seen: { name: string }[] = [];
    let api: Store<CheckoutState> | null = null;

    function Probe(): ReactElement {
      api = useCheckoutApi();
      const picked = useCheckout((state) => ({ name: state.name }), shallowEqual);
      seen.push(picked);
      return <span>name={picked.name}</span>;
    }

    render(
      <CheckoutProvider initialState={initialCheckout}>
        <Probe />
      </CheckoutProvider>,
    );
    const rendersAfterMount = seen.length;

    act(() => api!.setState({ email: 'x@y.io', address: 'Somewhere' }));
    expect(seen).toHaveLength(rendersAfterMount);

    act(() => api!.setState({ name: 'Zoe' }));
    expect(screen.getByText('name=Zoe')).toBeInTheDocument();
    expect(new Set(seen).size).toBe(2);
  });

  it('a selector that depends on a prop follows the new prop', () => {
    function FieldValue({ name }: { name: CheckoutField }): ReactElement {
      const value = useCheckout((state) => state[name]);
      return <output>{value}</output>;
    }
    const initialState = { ...initialCheckout, name: 'Ann', email: 'ann@example.com' };

    const { rerender } = render(
      <CheckoutProvider initialState={initialState}>
        <FieldValue name="name" />
      </CheckoutProvider>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Ann');

    rerender(
      <CheckoutProvider initialState={initialState}>
        <FieldValue name="email" />
      </CheckoutProvider>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('ann@example.com');
  });
});

describe('Context selectors — source checks', () => {
  const source = readFileSync(resolve(process.cwd(), 'src/lib/context-store.tsx'), 'utf8');

  it('subscribes through useSyncExternalStore and passes the store, not the state, through context', () => {
    expect(source).toMatch(/useSyncExternalStore\(/);
    expect(source).not.toMatch(/value=\{\{/);
  });
});
