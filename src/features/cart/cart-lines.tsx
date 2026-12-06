import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectCartLines } from './cart-selectors';
import { qtyChanged } from './cart-slice';

export function CartLines(): ReactElement {
  const dispatch = useAppDispatch();
  const lines = useAppSelector(selectCartLines);

  return (
    <ul aria-label="Cart">
      {lines.map((line) => (
        <li key={line.productId} className="row">
          <span>
            {line.title} × {line.qty}
          </span>
          <button
            type="button"
            aria-label={`Remove one ${line.title}`}
            onClick={() => dispatch(qtyChanged({ productId: line.productId, qty: line.qty - 1 }))}
          >
            −
          </button>
        </li>
      ))}
    </ul>
  );
}
