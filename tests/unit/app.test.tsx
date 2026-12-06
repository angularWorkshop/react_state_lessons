import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react';

import { apiFetch, authHeaders, handleUnauthorized } from '../../src/api/client';
import { App } from '../../src/App';
import { useAppStore } from '../../src/store/app-store';
import { selectCartCount } from '../../src/store/cart-slice';

beforeEach(() => {
  act(() => {
    useAppStore.setState(useAppStore.getInitialState(), true);
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const store = () => useAppStore.getState();

function mockFetch(status: number, body: unknown = []) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('Combined store', () => {
  it('has the state and the actions of both slices', () => {
    const initial = useAppStore.getInitialState();

    expect(initial).toMatchObject({ user: null, token: null, cart: [] });
    for (const action of ['login', 'logout', 'addToCart', 'removeFromCart', 'clearCart'] as const) {
      expect(typeof initial[action]).toBe('function');
    }
  });
});

describe('Session slice', () => {
  it('login trims the name, builds a token and ignores empty names', () => {
    act(() => store().login('   '));
    expect(store().user).toBeNull();

    act(() => store().login('  Ann Lee '));
    expect(store().user).toEqual({ name: 'Ann Lee' });
    expect(store().token).toBe('token-ann-lee');
  });

  it('logout clears the session and the cart', () => {
    act(() => {
      store().login('Ann');
      store().addToCart('mouse');
      store().logout();
    });

    expect(store()).toMatchObject({ user: null, token: null, cart: [] });
  });

  it('a different user gets an empty cart, the same user keeps it', () => {
    act(() => {
      store().login('Ann');
      store().addToCart('mouse');
      store().login('Ann');
    });
    expect(selectCartCount(store())).toBe(1);

    act(() => store().login('Bob'));
    expect(store().cart).toEqual([]);
    expect(store().token).toBe('token-bob');
  });
});

describe('Cart slice', () => {
  it('ignores addToCart while signed out (reads the session slice through get)', () => {
    act(() => store().addToCart('mouse'));

    expect(store().cart).toEqual([]);
  });

  it('counts repeated products without mutating old items', () => {
    act(() => {
      store().login('Ann');
      store().addToCart('mouse');
    });
    const firstItem = store().cart[0]!;

    act(() => {
      store().addToCart('mouse');
      store().addToCart('keyboard');
    });

    expect(store().cart).toEqual([
      { productId: 'mouse', qty: 2 },
      { productId: 'keyboard', qty: 1 },
    ]);
    expect(firstItem.qty).toBe(1);
    expect(selectCartCount(store())).toBe(3);
  });

  it('removeFromCart decrements, drops items at zero and ignores unknown ids silently', () => {
    act(() => {
      store().login('Ann');
      store().addToCart('mouse');
      store().addToCart('mouse');
      store().removeFromCart('mouse');
    });
    expect(store().cart).toEqual([{ productId: 'mouse', qty: 1 }]);

    act(() => store().removeFromCart('mouse'));
    expect(store().cart).toEqual([]);

    const listener = vi.fn();
    const unsubscribe = useAppStore.subscribe(listener);
    act(() => {
      store().removeFromCart('monitor');
      store().clearCart();
    });
    unsubscribe();
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('Store outside React', () => {
  it('authHeaders reads the token at call time', () => {
    expect(authHeaders()).toEqual({});

    act(() => store().login('Bob'));
    expect(authHeaders()).toEqual({ Authorization: 'Bearer token-bob' });

    act(() => store().logout());
    expect(authHeaders()).toEqual({});
  });

  it('handleUnauthorized logs out only on 401', () => {
    act(() => store().login('Bob'));

    act(() => {
      handleUnauthorized(403);
      handleUnauthorized(500);
    });
    expect(store().user).not.toBeNull();

    act(() => handleUnauthorized(401));
    expect(store().user).toBeNull();
  });

  it('apiFetch merges headers with the auth header', async () => {
    const fetchMock = mockFetch(200);
    act(() => store().login('Ann'));

    const response = await apiFetch('/api/orders', { headers: { 'X-Trace': '1' } });

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith('/api/orders', {
      headers: { 'X-Trace': '1', Authorization: 'Bearer token-ann' },
    });
  });

  it('apiFetch logs out and rejects on 401', async () => {
    mockFetch(401);
    act(() => {
      store().login('Ann');
      store().addToCart('mouse');
    });

    await expect(apiFetch('/api/orders')).rejects.toThrow('Unauthorized');
    expect(store()).toMatchObject({ user: null, token: null, cart: [] });
  });
});

describe('UI', () => {
  it('signs in, fills the cart and is logged out by a 401 response', async () => {
    mockFetch(401);
    render(<App />);

    fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), { target: { value: 'Ann' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('Signed in as Ann')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add mouse' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add mouse' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add monitor' }));
    expect(screen.getByText('Cart: 3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove mouse' }));
    expect(screen.getByText('Cart: 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Load orders' }));
    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('slices are typed StateCreators combined with spread; the API client uses no hooks', () => {
    expect(read('src/store/session-slice.ts')).toMatch(/StateCreator<\s*AppState,\s*\[\],\s*\[\],\s*SessionSlice\s*>/);
    expect(read('src/store/cart-slice.ts')).toMatch(/StateCreator<\s*AppState,\s*\[\],\s*\[\],\s*CartSlice\s*>/);

    const storeSource = read('src/store/app-store.ts');
    expect(storeSource).toMatch(/\.\.\.createSessionSlice\(/);
    expect(storeSource).toMatch(/\.\.\.createCartSlice\(/);

    const clientSource = read('src/api/client.ts');
    expect(clientSource).toMatch(/useAppStore\.getState\(\)/);
    expect(clientSource).not.toMatch(/useAppStore\(/);
  });
});
