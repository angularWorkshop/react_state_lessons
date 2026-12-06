import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { memo, Profiler, useState, type ReactElement } from 'react';

import { App } from '../../src/App';
import { CartProvider, useCart, useCartActions, type CartActions } from '../../src/cart/cart-context';
import { cartReducer, EMPTY_CART, type CartState } from '../../src/cart/cart-reducer';
import { formatPrice, selectCartTotals } from '../../src/cart/cart-totals';
import { PRODUCTS } from '../../src/cart/products';
import { CartSummary } from '../../src/components/cart-summary';
import { ProductList } from '../../src/components/product-list';

const [espresso, latte, cookie] = PRODUCTS as [(typeof PRODUCTS)[0], (typeof PRODUCTS)[0], (typeof PRODUCTS)[0]];

function click(name: string): void {
  fireEvent.click(screen.getByRole('button', { name }));
}

describe('Context split — reducer', () => {
  it('adds a new product with qty 1 and increments an existing one without mutating', () => {
    const once = cartReducer(EMPTY_CART, { type: 'added', product: espresso });
    const twice = cartReducer(once, { type: 'added', product: espresso });
    const withLatte = cartReducer(twice, { type: 'added', product: latte });

    expect(once.items).toEqual([{ ...espresso, qty: 1 }]);
    expect(twice.items).toEqual([{ ...espresso, qty: 2 }]);
    expect(withLatte.items.map((item) => item.id)).toEqual(['espresso', 'latte']);
    expect(once.items[0]!.qty).toBe(1);
    expect(EMPTY_CART.items).toEqual([]);
  });

  it('changes quantity, rounds it down and removes the item at zero or below', () => {
    const state: CartState = { items: [{ ...espresso, qty: 1 }, { ...latte, qty: 2 }] };

    expect(cartReducer(state, { type: 'quantityChanged', id: 'latte', qty: 3.7 }).items[1]!.qty).toBe(3);
    expect(cartReducer(state, { type: 'quantityChanged', id: 'espresso', qty: 0 }).items).toEqual([
      { ...latte, qty: 2 },
    ]);
    expect(cartReducer(state, { type: 'quantityChanged', id: 'latte', qty: -5 }).items).toEqual([
      { ...espresso, qty: 1 },
    ]);
  });

  it('returns the same state object when an action changes nothing', () => {
    const state: CartState = { items: [{ ...espresso, qty: 2 }] };

    expect(cartReducer(state, { type: 'removed', id: 'missing' })).toBe(state);
    expect(cartReducer(state, { type: 'quantityChanged', id: 'missing', qty: 4 })).toBe(state);
    expect(cartReducer(state, { type: 'quantityChanged', id: 'espresso', qty: 2 })).toBe(state);
    expect(cartReducer(EMPTY_CART, { type: 'cleared' })).toBe(EMPTY_CART);
    expect(cartReducer(state, { type: 'cleared' }).items).toEqual([]);
  });
});

describe('Context split — totals', () => {
  it('counts items and sums prices in cents', () => {
    expect(selectCartTotals(EMPTY_CART)).toEqual({ count: 0, total: 0 });
    expect(selectCartTotals({ items: [{ ...cookie, qty: 3 }] })).toEqual({ count: 3, total: 0.3 });
    expect(selectCartTotals({ items: [{ ...espresso, qty: 2 }, { ...cookie, qty: 1 }] })).toEqual({
      count: 3,
      total: 4.3,
    });
    expect(formatPrice(0.3)).toBe('$0.30');
  });
});

describe('Context split — hooks', () => {
  it('useCart throws a clear error outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    function Orphan(): ReactElement {
      useCart();
      return <span />;
    }

    expect(() => render(<Orphan />)).toThrow('useCart must be used inside <CartProvider>');
  });

  it('useCartActions throws a clear error outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    function Orphan(): ReactElement {
      useCartActions();
      return <span />;
    }

    expect(() => render(<Orphan />)).toThrow('useCartActions must be used inside <CartProvider>');
  });
});

describe('Context split — UI', () => {
  it('adds, increases, decreases, removes and clears items', () => {
    render(<App />);
    const cart = within(screen.getByRole('region', { name: 'Cart' }));
    expect(cart.getByText('Cart is empty')).toBeInTheDocument();

    click('Add Espresso');
    click('Add Espresso');
    click('Add Cookie');
    expect(cart.getByText('Espresso × 2')).toBeInTheDocument();
    expect(cart.getByText('Items: 3')).toBeInTheDocument();
    expect(cart.getByText('Total: $4.30')).toBeInTheDocument();

    click('Increase Cookie');
    click('Decrease Espresso');
    expect(cart.getByText('Total: $2.30')).toBeInTheDocument();

    click('Decrease Espresso');
    expect(cart.queryByText(/Espresso ×/)).not.toBeInTheDocument();

    click('Remove Cookie');
    expect(cart.getByText('Cart is empty')).toBeInTheDocument();

    click('Add Latte');
    click('Clear cart');
    expect(cart.getByText('Items: 0')).toBeInTheDocument();
  });

  it('starts from initialItems and keeps two providers independent', () => {
    render(
      <>
        <section aria-label="First">
          <CartProvider initialItems={[{ ...latte, qty: 2 }]}>
            <ProductList />
            <CartSummary />
          </CartProvider>
        </section>
        <section aria-label="Second">
          <CartProvider>
            <CartSummary />
          </CartProvider>
        </section>
      </>,
    );
    const first = within(screen.getByRole('region', { name: 'First' }));
    const second = within(screen.getByRole('region', { name: 'Second' }));

    expect(first.getByText('Latte × 2')).toBeInTheDocument();
    fireEvent.click(first.getByRole('button', { name: 'Add Latte' }));

    expect(first.getByText('Items: 3')).toBeInTheDocument();
    expect(second.getByText('Items: 0')).toBeInTheDocument();
  });
});

describe('Context split — render isolation', () => {
  it('a component that only uses actions does not re-render when the cart changes', () => {
    const onRender = vi.fn();
    render(
      <CartProvider>
        <Profiler id="products" onRender={onRender}>
          <ProductList />
        </Profiler>
        <CartSummary />
      </CartProvider>,
    );
    const mounted = onRender.mock.calls.length;

    click('Add Espresso');
    click('Add Latte');
    click('Increase Latte');

    expect(screen.getByText('Items: 3')).toBeInTheDocument();
    expect(onRender).toHaveBeenCalledTimes(mounted);
  });

  it('keeps the actions object identical across cart updates', () => {
    const seen: CartActions[] = [];
    function Probe(): ReactElement {
      useCart();
      seen.push(useCartActions());
      return <span />;
    }

    render(
      <CartProvider>
        <Probe />
        <ProductList />
      </CartProvider>,
    );
    click('Add Espresso');
    click('Add Cookie');

    expect(seen.length).toBeGreaterThanOrEqual(3);
    expect(new Set(seen).size).toBe(1);
  });

  it('a re-render of the provider from above does not re-render memoized consumers', () => {
    const stateRenders = vi.fn();
    const actionRenders = vi.fn();
    const StateProbe = memo(function StateProbe() {
      useCart();
      stateRenders();
      return null;
    });
    const ActionsProbe = memo(function ActionsProbe() {
      useCartActions();
      actionRenders();
      return null;
    });
    function Host(): ReactElement {
      const [tick, setTick] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setTick(tick + 1)}>
            Rerender {tick}
          </button>
          <CartProvider>
            <StateProbe />
            <ActionsProbe />
          </CartProvider>
        </>
      );
    }

    render(<Host />);
    click('Rerender 0');
    click('Rerender 1');

    expect(stateRenders).toHaveBeenCalledTimes(1);
    expect(actionRenders).toHaveBeenCalledTimes(1);
  });

  it('a no-op action does not re-render the cart', () => {
    const onRender = vi.fn();
    render(
      <CartProvider>
        <Profiler id="summary" onRender={onRender}>
          <CartSummary />
        </Profiler>
      </CartProvider>,
    );
    const mounted = onRender.mock.calls.length;

    click('Clear cart');
    click('Clear cart');

    expect(onRender).toHaveBeenCalledTimes(mounted);
  });
});

describe('Context split — source checks', () => {
  const source = readFileSync(resolve(process.cwd(), 'src/cart/cart-context.tsx'), 'utf8');

  it('creates two contexts and memoizes the actions', () => {
    expect(source.match(/createContext\s*</g) ?? []).toHaveLength(2);
    expect(source).toMatch(/useMemo\s*[<(]/);
  });
});
