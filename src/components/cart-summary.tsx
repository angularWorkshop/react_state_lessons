import type { ReactElement } from 'react';

import { useCart, useCartActions } from '../cart/cart-context';
import { formatPrice, selectCartTotals } from '../cart/cart-totals';

export function CartSummary(): ReactElement {
  const cart = useCart();
  const { setQuantity, remove, clear } = useCartActions();
  const { count, total } = selectCartTotals(cart);

  return (
    <section aria-label="Cart">
      <h2>Cart</h2>
      {cart.items.length === 0 ? (
        <p className="muted">Cart is empty</p>
      ) : (
        <ul>
          {cart.items.map((item) => (
            <li key={item.id} className="row">
              <span>
                {item.name} × {item.qty}
              </span>
              <button type="button" onClick={() => setQuantity(item.id, item.qty + 1)}>
                Increase {item.name}
              </button>
              <button type="button" onClick={() => setQuantity(item.id, item.qty - 1)}>
                Decrease {item.name}
              </button>
              <button type="button" onClick={() => remove(item.id)}>
                Remove {item.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p>Items: {count}</p>
      <p>Total: {formatPrice(total)}</p>
      <button type="button" onClick={clear}>
        Clear cart
      </button>
    </section>
  );
}
