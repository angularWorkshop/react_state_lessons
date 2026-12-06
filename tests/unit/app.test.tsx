import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Profiler, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { selectCartLines, selectCartTotal } from '../../src/features/cart/cart-selectors';
import { addedToCart, qtyChanged } from '../../src/features/cart/cart-slice';
import { CartSummary } from '../../src/features/cart/cart-summary';
import { selectCategories, selectVisibleProducts } from '../../src/features/catalog/catalog-selectors';
import { searchChanged, sortToggled, stockChanged } from '../../src/features/catalog/catalog-slice';
import { ProductList } from '../../src/features/catalog/product-list';

type Store = ReturnType<typeof makeStore>;

const titles = (items: { title: string }[]) => items.map((item) => item.title);

function storeWithCart(): Store {
  const store = makeStore();
  store.dispatch(addedToCart('p2'));
  store.dispatch(addedToCart('p2'));
  store.dispatch(addedToCart('p3'));
  return store;
}

function renderCounted(ui: ReactElement, store: Store) {
  const onRender = vi.fn();
  render(
    <Provider store={store}>
      <Profiler id="probe" onRender={onRender}>
        {ui}
      </Profiler>
    </Provider>,
  );
  return onRender;
}

describe('T15.1 — catalog selectors', () => {
  it('selectVisibleProducts keeps in-stock products, searches case-insensitively and sorts by price', () => {
    const store = makeStore();
    store.dispatch(searchChanged('  MOUSE '));
    expect(titles(selectVisibleProducts(store.getState()))).toEqual(['Wireless mouse']);

    store.dispatch(searchChanged(''));
    store.dispatch(sortToggled());
    expect(titles(selectVisibleProducts(store.getState()))).toEqual([
      'USB-C cable',
      'HDMI cable',
      'Wireless mouse',
      'Low-profile keyboard',
      'Mechanical keyboard',
    ]);
    expect(store.getState().catalog.products[0]!.title).toBe('Mechanical keyboard');
  });

  it('selectVisibleProducts is not recomputed when only the cart changes', () => {
    const store = makeStore();
    const before = selectVisibleProducts(store.getState());
    const runs = selectVisibleProducts.recomputations();

    store.dispatch(addedToCart('p1'));

    expect(selectVisibleProducts(store.getState())).toBe(before);
    expect(selectVisibleProducts.recomputations()).toBe(runs);
  });

  it('selectVisibleProducts is recomputed when a product goes out of stock', () => {
    const store = makeStore();
    const before = selectVisibleProducts(store.getState());

    store.dispatch(stockChanged({ id: 'p2', inStock: false }));

    const after = selectVisibleProducts(store.getState());
    expect(after).not.toBe(before);
    expect(titles(after)).not.toContain('Wireless mouse');
  });

  it('selectCategories returns unique categories and the same array until products change', () => {
    const store = makeStore();
    const first = selectCategories(store.getState());
    expect(first).toEqual(['keyboards', 'mice', 'cables']);
    expect(selectCategories(store.getState())).toBe(first);

    store.dispatch(searchChanged('cable'));
    store.dispatch(addedToCart('p1'));
    expect(selectCategories(store.getState())).toBe(first);
  });
});

describe('T15.1 — cart selectors', () => {
  it('selectCartLines joins cart items with products and skips unknown products', () => {
    const store = storeWithCart();
    store.dispatch(addedToCart('ghost'));

    expect(selectCartLines(store.getState())).toEqual([
      { productId: 'p2', title: 'Wireless mouse', price: 35, qty: 2, lineTotal: 70 },
      { productId: 'p3', title: 'USB-C cable', price: 9, qty: 1, lineTotal: 9 },
    ]);
  });

  it('selectCartLines keeps the same array while the user types in the search box', () => {
    const store = storeWithCart();
    const before = selectCartLines(store.getState());
    const runs = selectCartLines.recomputations();

    store.dispatch(searchChanged('k'));
    store.dispatch(sortToggled());

    expect(selectCartLines(store.getState())).toBe(before);
    expect(selectCartLines.recomputations()).toBe(runs);
  });

  it('selectCartLines and selectCartTotal are recomputed when a quantity changes', () => {
    const store = storeWithCart();
    const before = selectCartLines(store.getState());

    store.dispatch(qtyChanged({ productId: 'p3', qty: 3 }));

    expect(selectCartLines(store.getState())).not.toBe(before);
    expect(selectCartTotal(store.getState())).toBe(97);
  });

  it('selectCartTotal does not rerun its result function on unrelated actions', () => {
    const store = storeWithCart();
    expect(selectCartTotal(store.getState())).toBe(79);
    const runs = selectCartTotal.recomputations();

    store.dispatch(searchChanged('cable'));
    store.dispatch(sortToggled());
    selectCartTotal(store.getState());

    expect(selectCartTotal.recomputations()).toBe(runs);
  });
});

describe('T15.1 — re-renders', () => {
  it('ProductList does not re-render when something is added to the cart', () => {
    const store = makeStore();
    const onRender = renderCounted(<ProductList />, store);
    const mounted = onRender.mock.calls.length;

    act(() => {
      store.dispatch(addedToCart('p1'));
    });

    expect(onRender).toHaveBeenCalledTimes(mounted);
  });

  it('CartSummary ignores search changes and updates when the cart changes', () => {
    const store = storeWithCart();
    const onRender = renderCounted(<CartSummary />, store);
    const mounted = onRender.mock.calls.length;

    act(() => {
      store.dispatch(searchChanged('cable'));
    });
    expect(onRender).toHaveBeenCalledTimes(mounted);

    act(() => {
      store.dispatch(addedToCart('p1'));
    });
    expect(screen.getByTestId('cart-summary')).toHaveTextContent('4 items · 199.00');
  });
});

describe('T15.1 — UI', () => {
  it('searches, sorts, adds to the cart and removes items again', () => {
    render(<App />);
    expect(screen.getByTestId('cart-summary')).toHaveTextContent('Cart is empty');

    fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), { target: { value: 'cable' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sort by price' }));
    const products = screen.getByRole('list', { name: 'Products' });
    expect(within(products).getAllByRole('listitem').map((item) => item.firstChild?.textContent)).toEqual([
      'USB-C cable',
      'HDMI cable',
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'Add HDMI cable' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add HDMI cable' }));
    expect(screen.getByTestId('cart-summary')).toHaveTextContent('2 items · 24.00');

    fireEvent.click(screen.getByRole('button', { name: 'Remove one HDMI cable' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove one HDMI cable' }));
    expect(screen.getByTestId('cart-summary')).toHaveTextContent('Cart is empty');
  });
});
