import { useReducer, useState, type ReactElement } from 'react';

import { PRODUCTS } from '../cart/products';
import { cartReducer, initialCartState } from '../cart/reducer';
import { selectCartTotal, selectItemCount, selectSubtotal } from '../cart/selectors';

export function Cart(): ReactElement {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  const [code, setCode] = useState('');

  return (
    <section aria-label="Shop">
      <h1>Shop</h1>
      <div className="row">
        {PRODUCTS.map((product) => (
          <button key={product.id} type="button" onClick={() => dispatch({ type: 'added', product })}>
            Add {product.name}
          </button>
        ))}
      </div>

      {state.items.length === 0 ? (
        <p className="muted">Cart is empty</p>
      ) : (
        <ul aria-label="Cart">
          {state.items.map((item) => (
            <li key={item.productId} className="row">
              <span>
                {item.name} × {item.quantity}
              </span>
              <input
                type="number"
                aria-label={`Quantity of ${item.name}`}
                value={item.quantity}
                onChange={(event) =>
                  dispatch({ type: 'quantityChanged', productId: item.productId, quantity: Number(event.target.value) })
                }
              />
              <button type="button" onClick={() => dispatch({ type: 'removed', productId: item.productId })}>
                Remove {item.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="row">
        {state.coupon === null ? (
          <>
            <input aria-label="Coupon" value={code} onChange={(event) => setCode(event.target.value)} />
            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'couponApplied', code: code.trim().toUpperCase() });
                setCode('');
              }}
            >
              Apply coupon
            </button>
          </>
        ) : (
          <>
            <span>Coupon {state.coupon}</span>
            <button type="button" onClick={() => dispatch({ type: 'couponRemoved' })}>
              Remove coupon
            </button>
          </>
        )}
      </div>

      <p>Items: {selectItemCount(state)}</p>
      <p>Subtotal: ${selectSubtotal(state)}</p>
      <p>Total: ${selectCartTotal(state)}</p>
      <button type="button" onClick={() => dispatch({ type: 'cleared' })}>
        Clear cart
      </button>
    </section>
  );
}
