// TODO: the summary shows the right text, but it re-renders after every action in the app. Fix it.
import type { ReactElement } from 'react';

import { useAppSelector } from '../../app/hooks';
import { selectCartCount, selectCartTotal } from './cart-selectors';

export function CartSummary(): ReactElement {
  const { count, total } = useAppSelector((state) => ({
    count: selectCartCount(state),
    total: selectCartTotal(state),
  }));

  if (count === 0) {
    return <p data-testid="cart-summary">Cart is empty</p>;
  }

  return (
    <p data-testid="cart-summary">
      {count} items · {total.toFixed(2)}
    </p>
  );
}
