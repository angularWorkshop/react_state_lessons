import type { ReactElement } from 'react';

import { CATALOG } from '../api/orders';
import { useRenderCount } from '../lib/render-count';
import type { OrderItem } from '../order/schema';

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

// TODO: the form passes all rows down and re-renders itself on every keystroke to do it.
// Let OrderTotal take `control` and subscribe to the rows itself with useWatch.
// An empty quantity (NaN) must count as zero, not turn the total into "$NaN".
export function OrderTotal({ items }: { items: OrderItem[] }): ReactElement {
  useRenderCount('OrderTotal');

  const totalCents = items.reduce((sum, item) => {
    const product = CATALOG.find((candidate) => candidate.sku === item.sku);
    return product ? sum + product.priceCents * item.quantity : sum;
  }, 0);

  return <p data-testid="order-total">Total: {formatCents(totalCents)}</p>;
}
