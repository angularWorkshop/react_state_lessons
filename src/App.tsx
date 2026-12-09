import { useState, type FormEvent, type ReactElement } from 'react';

import { apiFetch, authHeaders } from './api/client';
import { useAppStore } from './store/app-store';
import { selectCartCount } from './store/cart-slice';
import { installDemoBackend } from './server/orders-backend';

if (import.meta.env.MODE !== 'test') installDemoBackend();

const PRODUCTS = ['keyboard', 'mouse', 'monitor'];

function LoginForm(): ReactElement {
  const [name, setName] = useState('');
  const login = useAppStore((state) => state.login);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    login(name);
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
      <button type="submit">Sign in</button>
    </form>
  );
}

function Shop(): ReactElement {
  const [orders, setOrders] = useState<string | null>(null);
  const userName = useAppStore((state) => state.user?.name);
  const cart = useAppStore((state) => state.cart);
  const cartCount = useAppStore(selectCartCount);
  const addToCart = useAppStore((state) => state.addToCart);
  const removeFromCart = useAppStore((state) => state.removeFromCart);
  const logout = useAppStore((state) => state.logout);

  async function loadOrders(): Promise<void> {
    try {
      const response = await apiFetch('/api/orders');
      const data = (await response.json()) as unknown[];
      setOrders(`Orders: ${data.length}`);
    } catch (error) {
      setOrders(error instanceof Error ? error.message : 'Failed');
    }
  }

  return (
    <section>
      <p>Signed in as {userName}</p>
      <div className="row">
        {PRODUCTS.map((product) => (
          <button key={product} type="button" onClick={() => addToCart(product)}>
            Add {product}
          </button>
        ))}
      </div>
      <p>Cart: {cartCount}</p>
      <ul aria-label="Cart">
        {cart.map((item) => (
          <li key={item.productId} className="row">
            {item.productId} × {item.qty}
            <button type="button" onClick={() => removeFromCart(item.productId)}>
              Remove {item.productId}
            </button>
          </li>
        ))}
      </ul>
      <p className="muted">
        Headers: {JSON.stringify(authHeaders())}
      </p>
      <div className="row">
        <button type="button" onClick={() => void loadOrders()}>
          Load orders
        </button>
        <button type="button" onClick={logout}>
          Sign out
        </button>
      </div>
      {orders && <p role="status">{orders}</p>}
    </section>
  );
}

export function App(): ReactElement {
  const isSignedIn = useAppStore((state) => state.user !== null);

  return (
    <main className="page">
      <h1>Zustand slices</h1>
      {isSignedIn ? <Shop /> : <LoginForm />}
    </main>
  );
}
