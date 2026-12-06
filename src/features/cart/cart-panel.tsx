import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { itemRemoved, placeOrder, selectCartItems, selectCartTotal } from './cart-slice';

export function CartPanel(): ReactElement {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const total = useAppSelector(selectCartTotal);
  const status = useAppSelector((state) => state.cart.status);
  const error = useAppSelector((state) => state.cart.error);
  const lastOrderId = useAppSelector((state) => state.cart.lastOrderId);

  let statusText = '';
  if (status === 'submitting') statusText = 'Placing order…';
  if (status === 'succeeded') statusText = `Order ${lastOrderId} placed`;
  if (status === 'failed') statusText = `Order failed: ${error}`;

  return (
    <section aria-label="Cart">
      <h2>Cart</h2>
      <ul aria-label="Cart items">
        {items.map((item) => (
          <li key={item.productId} className="row">
            <span>
              {item.title} × {item.quantity}
            </span>
            <button type="button" aria-label={`Remove ${item.title}`} onClick={() => dispatch(itemRemoved(item.productId))}>
              ×
            </button>
          </li>
        ))}
      </ul>
      <p>Total: ${total}</p>
      <button type="button" disabled={items.length === 0 || status === 'submitting'} onClick={() => void dispatch(placeOrder())}>
        Place order
      </button>
      <p role="status">{statusText}</p>
    </section>
  );
}
