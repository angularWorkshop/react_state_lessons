import { fireEvent, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';

import { PRODUCTS, type Product } from '../../src/cart/products';
import { cartReducer, initialCartState } from '../../src/cart/reducer';
import { selectCartTotal } from '../../src/cart/selectors';
import type { CartAction, CartState } from '../../src/cart/types';

const [keyboard, mouse, monitor] = PRODUCTS as [Product, Product, Product];

function run(state: CartState, ...actions: CartAction[]): CartState {
  return actions.reduce(cartReducer, state);
}

function cartWith(...products: Product[]): CartState {
  return run({ items: [], coupon: null }, ...products.map((product): CartAction => ({ type: 'added', product })));
}

// Every UI test gets fresh modules, so one test cannot leak state into another.
async function renderCart(strict = false): Promise<void> {
  vi.resetModules();
  const { Cart } = await import('../../src/components/cart');
  render(strict ? <StrictMode><Cart /></StrictMode> : <Cart />);
}

function click(name: string): void {
  fireEvent.click(screen.getByRole('button', { name }));
}

describe('Reducer bugs — adding', () => {
  it('adding the same product twice under StrictMode gives quantity 2', async () => {
    await renderCart(true);

    click('Add Keyboard');
    click('Add Keyboard');

    expect(screen.getByText('Keyboard × 2')).toBeInTheDocument();
    expect(screen.getByText('Items: 2')).toBeInTheDocument();
  });

  it('increasing a quantity does not touch the previous state', () => {
    const before = cartWith(keyboard, mouse);
    const snapshot = structuredClone(before);

    const after = cartReducer(before, { type: 'added', product: keyboard });

    expect(before).toEqual(snapshot);
    expect(after.items[0]!.quantity).toBe(2);
    expect(after.items[1]).toBe(before.items[1]);
  });

  it('adding a new product creates a new items array', () => {
    const before = cartWith(keyboard);

    const after = cartReducer(before, { type: 'added', product: mouse });

    expect(before.items).toHaveLength(1);
    expect(after.items).not.toBe(before.items);
    expect(after.items.map((item) => item.productId)).toEqual(['keyboard', 'mouse']);
  });

  it('Clear cart always gives an empty cart', async () => {
    await renderCart();

    click('Add Monitor');
    click('Clear cart');
    expect(screen.getByText('Cart is empty')).toBeInTheDocument();

    click('Add Mouse');
    click('Clear cart');
    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
  });
});

describe('Reducer bugs — removing and quantities', () => {
  it('removing a product that is not in the cart changes nothing', () => {
    const state = cartWith(keyboard, mouse);

    expect(cartReducer(state, { type: 'removed', productId: 'monitor' })).toBe(state);
    expect(run(state, { type: 'removed', productId: 'keyboard' }).items.map((item) => item.name)).toEqual(['Mouse']);
  });

  it('a quantity of zero or less removes the line', () => {
    const state = cartWith(keyboard, mouse);

    expect(run(state, { type: 'quantityChanged', productId: 'keyboard', quantity: 0 }).items).toHaveLength(1);
    expect(run(state, { type: 'quantityChanged', productId: 'mouse', quantity: -3 }).items).toHaveLength(1);

    const five = run(state, { type: 'quantityChanged', productId: 'mouse', quantity: 5 });
    expect(five.items[1]!.quantity).toBe(5);
    expect(five.items[0]).toBe(state.items[0]);
  });
});

describe('Reducer bugs — coupons and totals', () => {
  it('a coupon can be removed again', async () => {
    await renderCart();
    click('Add Monitor');

    fireEvent.change(screen.getByRole('textbox', { name: 'Coupon' }), { target: { value: 'half' } });
    click('Apply coupon');
    expect(screen.getByText('Total: $100')).toBeInTheDocument();

    click('Remove coupon');
    expect(screen.getByText('Total: $200')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Coupon' })).toBeInTheDocument();
  });

  it('the total follows the coupon even when the items did not change', () => {
    const state = cartWith(mouse, monitor);
    const withCoupon = cartReducer(state, { type: 'couponApplied', code: 'SAVE10' });

    expect(selectCartTotal(state)).toBe(220);
    expect(selectCartTotal(withCoupon)).toBe(198);
    expect(selectCartTotal(state)).toBe(220);
  });

  it('unknown or repeated coupons return the same state', () => {
    const state = run(cartWith(mouse), { type: 'couponApplied', code: 'SAVE10' });

    expect(cartReducer(state, { type: 'couponApplied', code: 'SAVE10' })).toBe(state);
    expect(cartReducer(state, { type: 'couponApplied', code: 'FREE' })).toBe(state);
  });

  it('throws on an unknown action', () => {
    const bogus = { type: 'bogus' } as unknown as CartAction;
    expect(() => cartReducer(initialCartState, bogus)).toThrow('Unknown action: bogus');
  });

  it('shows correct numbers for a typical session', async () => {
    await renderCart();

    click('Add Mouse');
    click('Add Monitor');
    click('Add Mouse');
    fireEvent.change(screen.getByRole('textbox', { name: 'Coupon' }), { target: { value: 'SAVE10' } });
    click('Apply coupon');

    expect(screen.getByText('Items: 3')).toBeInTheDocument();
    expect(screen.getByText('Subtotal: $240')).toBeInTheDocument();
    expect(screen.getByText('Total: $216')).toBeInTheDocument();
  });
});
