import type { ReactElement } from 'react';

import { useCartActions } from '../cart/cart-context';
import { formatPrice } from '../cart/cart-totals';
import { PRODUCTS } from '../cart/products';

// Only dispatches, so it must not re-render when the cart changes.
export function ProductList(): ReactElement {
  const { add } = useCartActions();

  return (
    <ul className="products">
      {PRODUCTS.map((product) => (
        <li key={product.id} className="row">
          <span>
            {product.name}, {formatPrice(product.price)}
          </span>
          <button type="button" onClick={() => add(product)}>
            Add {product.name}
          </button>
        </li>
      ))}
    </ul>
  );
}
