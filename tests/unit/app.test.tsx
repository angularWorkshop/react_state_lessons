import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Profiler } from 'react';
import { Provider } from 'react-redux';

import { App } from '../../src/App';
import { PRODUCTS, type ShopApi } from '../../src/api/shop-api';
import { makeStore } from '../../src/app/store';
import { itemAdded, itemRemoved, placeOrder, selectCartTotal } from '../../src/features/cart/cart-slice';
import { selectVisibleProducts } from '../../src/features/catalog/catalog-selectors';
import { categoryChanged, filtersReset, queryChanged, sortChanged } from '../../src/features/catalog/catalog-slice';
import { ProductList } from '../../src/features/catalog/product-list';

const [refactoring, celeste, kindOfBlue, cleanArchitecture, hades] = PRODUCTS as [
  (typeof PRODUCTS)[number],
  (typeof PRODUCTS)[number],
  (typeof PRODUCTS)[number],
  (typeof PRODUCTS)[number],
  (typeof PRODUCTS)[number],
];

function apiThat(result: 'succeeds' | 'fails'): ShopApi & { placeOrder: ReturnType<typeof vi.fn> } {
  return {
    placeOrder: vi.fn(async () => {
      if (result === 'fails') throw new Error('Out of stock');
      return { orderId: 'A-1' };
    }),
  };
}

const titles = (products: Array<{ title: string }>) => products.map((product) => product.title);

beforeEach(() => {
  // Real bugs, not noise: React-Redux warns when a selector returns a new reference for the same state.
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Catalog', () => {
  it('filters by category and by a trimmed, case-insensitive query', () => {
    const store = makeStore();
    store.dispatch(categoryChanged('books'));
    expect(titles(selectVisibleProducts(store.getState()))).toEqual(['Refactoring', 'Clean Architecture']);

    store.dispatch(categoryChanged('all'));
    store.dispatch(queryChanged('  HA '));
    expect(titles(selectVisibleProducts(store.getState()))).toEqual(['Hades']);
  });

  it('sorting by price does not touch the order of products in the state', () => {
    const store = makeStore();
    const before = titles(store.getState().catalog.items);

    store.dispatch(sortChanged('price-asc'));
    expect(() => selectVisibleProducts(store.getState())).not.toThrow();
    expect(titles(selectVisibleProducts(store.getState()))).toEqual([
      'Kind of Blue',
      'Celeste',
      'Hades',
      'Clean Architecture',
      'Refactoring',
    ]);
    expect(titles(store.getState().catalog.items)).toEqual(before);

    // Preloaded (not frozen) data must not be reordered either.
    const preloaded = makeStore({
      preloadedState: { catalog: { items: [refactoring, celeste], query: '', category: 'all', sort: 'price-asc' } },
    });
    selectVisibleProducts(preloaded.getState());
    expect(() => preloaded.dispatch(queryChanged(''))).not.toThrow();
    expect(titles(preloaded.getState().catalog.items)).toEqual(['Refactoring', 'Celeste']);
  });

  it('selectVisibleProducts returns the same array for the same state and a new one when filters change', () => {
    const store = makeStore();
    store.dispatch(categoryChanged('games'));
    const first = selectVisibleProducts(store.getState());

    expect(selectVisibleProducts(store.getState())).toBe(first);
    store.dispatch(itemAdded(kindOfBlue));
    expect(selectVisibleProducts(store.getState())).toBe(first);

    store.dispatch(sortChanged('price-desc'));
    expect(titles(selectVisibleProducts(store.getState()))).toEqual(['Hades', 'Celeste']);
  });

  it('ProductList does not re-render when only the cart changes', () => {
    const store = makeStore();
    store.dispatch(categoryChanged('music'));
    const onRender = vi.fn();
    render(
      <Provider store={store}>
        <Profiler id="list" onRender={onRender}>
          <ProductList />
        </Profiler>
      </Provider>,
    );
    const mounted = onRender.mock.calls.length;

    act(() => {
      store.dispatch(itemAdded(hades));
      store.dispatch(itemAdded(cleanArchitecture));
    });
    expect(onRender.mock.calls.length).toBe(mounted);
  });

  it('filtersReset restores the query, the category and the sort order, and keeps the products', () => {
    const store = makeStore();
    store.dispatch(queryChanged('re'));
    store.dispatch(categoryChanged('books'));
    store.dispatch(sortChanged('price-asc'));

    store.dispatch(filtersReset());
    expect(store.getState().catalog).toEqual({ items: PRODUCTS, query: '', category: 'all', sort: 'featured' });
  });
});

describe('Cart', () => {
  it('itemAdded adds a line or increments its quantity; the total follows', () => {
    const store = makeStore();
    store.dispatch(itemAdded(celeste));
    store.dispatch(itemAdded(celeste));
    store.dispatch(itemAdded(refactoring));

    expect(store.getState().cart.items.map((item) => [item.title, item.quantity])).toEqual([
      ['Celeste', 2],
      ['Refactoring', 1],
    ]);
    expect(selectCartTotal(store.getState())).toBe(85);
  });

  it('itemRemoved removes the line and resets a failed status to idle', () => {
    const store = makeStore({
      preloadedState: {
        cart: {
          items: [{ productId: 'p2', title: 'Celeste', price: 20, quantity: 1 }],
          status: 'failed',
          error: 'Out of stock',
          lastOrderId: null,
        },
      },
    });

    expect(() => store.dispatch(itemRemoved('p2'))).not.toThrow();
    expect(store.getState().cart.items).toEqual([]);
    expect(store.getState().cart.status).toBe('idle');
  });

  it('placeOrder: submitting, then the cart is emptied and the order id is stored', async () => {
    const api = apiThat('succeeds');
    const store = makeStore({ api });
    store.dispatch(itemAdded(hades));

    const pending = store.dispatch(placeOrder());
    expect(store.getState().cart.status).toBe('submitting');
    await pending;

    expect(api.placeOrder).toHaveBeenCalledWith([{ productId: 'p5', quantity: 1 }]);
    expect(store.getState().cart).toMatchObject({ status: 'succeeded', items: [], lastOrderId: 'A-1', error: null });
  });

  it('a failed order keeps the items and stores the server message', async () => {
    const store = makeStore({ api: apiThat('fails') });
    store.dispatch(itemAdded(hades));

    await store.dispatch(placeOrder());

    expect(store.getState().cart.status).toBe('failed');
    expect(store.getState().cart.error).toBe('Out of stock');
    expect(store.getState().cart.items).toHaveLength(1);
  });
});

describe('UI', () => {
  it('the sort select reorders the list, and "Reset filters" puts everything back', () => {
    render(<App store={makeStore()} />);

    fireEvent.change(screen.getByRole('combobox', { name: 'Sort' }), { target: { value: 'price-desc' } });
    const list = () => within(screen.getByRole('list', { name: 'Products' })).getAllByRole('listitem');
    expect(list()[0]).toHaveTextContent('Refactoring');
    expect(list()[4]).toHaveTextContent('Kind of Blue');

    fireEvent.change(screen.getByRole('combobox', { name: 'Category' }), { target: { value: 'games' } });
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getByRole('combobox', { name: 'Sort' })).toHaveValue('featured');
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('all');
    expect(list()[0]).toHaveTextContent('Refactoring');
    expect(list()[1]).toHaveTextContent('Celeste');
  });

  it('shows the server message when the order fails, and removing an item works afterwards', async () => {
    render(<App store={makeStore({ api: apiThat('fails') })} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add Celeste to cart' }));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Place order' }));
    });
    expect(screen.getByRole('status')).toHaveTextContent('Order failed: Out of stock');

    fireEvent.click(screen.getByRole('button', { name: 'Remove Celeste' }));
    expect(screen.getByText('Total: $0')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});
