import type { ReactElement } from 'react';

import { useAppSelector } from '../../app/hooks';
import { selectCartCount, selectCartTotal } from './cart-selectors';

export function CartSummary(): ReactElement {
  // Two selectors returning primitives: useSelector compares them with ===, no new objects.
  const count = useAppSelector(selectCartCount);
  const total = useAppSelector(selectCartTotal);

  if (count === 0) {
    return <p data-testid="cart-summary">Cart is empty</p>;
  }

  return (
    <p data-testid="cart-summary">
      {count} items · {total.toFixed(2)}
    </p>
  );
}
