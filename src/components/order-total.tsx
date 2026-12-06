import type { ReactElement } from 'react';
import { useWatch, type Control } from 'react-hook-form';

import { CATALOG } from '../api/orders';
import { useRenderCount } from '../lib/render-count';
import type { OrderInput, OrderValues } from '../order/schema';

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

interface OrderTotalProps {
  control: Control<OrderInput, unknown, OrderValues>;
}

export function OrderTotal({ control }: OrderTotalProps): ReactElement {
  useRenderCount('OrderTotal');
  // Only this component subscribes to the items: a keystroke re-renders the total, not the whole form.
  const items = useWatch({ control, name: 'items' });

  const totalCents = items.reduce((sum, item) => {
    const product = CATALOG.find((candidate) => candidate.sku === item.sku);
    const quantity = Number.isFinite(item.quantity) ? item.quantity : 0;
    return product ? sum + product.priceCents * quantity : sum;
  }, 0);

  return <p data-testid="order-total">Total: {formatCents(totalCents)}</p>;
}
