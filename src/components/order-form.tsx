import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ReactElement } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

import { CATALOG, ordersApi } from '../api/orders';
import { useRenderCount } from '../lib/render-count';
import { defaultOrderValues, emptyItem, orderSchema, type OrderInput, type OrderValues } from '../order/schema';
import { OrderTotal } from './order-total';

// TODO: finish the order form.
//   - rows: a key, `Move item N up` / `Move item N down` (disabled at the edges), `Remove item N`;
//     an empty list shows `No items yet`;
//   - row errors next to the row, aria-invalid on the field;
//   - the list error (empty list, duplicates) in a role="alert" block: check where RHF puts it;
//   - the total must not re-render the whole form on every keystroke;
//   - after a successful order: `Order #<id> placed` (role="status") and back to one empty row.
// Keep useRenderCount('OrderForm'): the tests count renders with it.
export function OrderForm(): ReactElement {
  useRenderCount('OrderForm');
  const [placedId, setPlacedId] = useState<string | null>(null);
  const { register, control, handleSubmit, watch } = useForm<OrderInput, unknown, OrderValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: defaultOrderValues,
  });
  const { fields, append } = useFieldArray({ control, name: 'items' });
  const items = watch('items');

  async function onSubmit(values: OrderValues): Promise<void> {
    const { id } = await ordersApi.placeOrder(values);
    setPlacedId(id);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <ol aria-label="Order items">
        {fields.map((_field, index) => (
          <li key={index} className="row">
            <select aria-label={`Product ${index + 1}`} {...register(`items.${index}.sku`)}>
              <option value="">Choose a product</option>
              {CATALOG.map((product) => (
                <option key={product.sku} value={product.sku}>
                  {product.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              aria-label={`Quantity ${index + 1}`}
              {...register(`items.${index}.quantity`, { valueAsNumber: true })}
            />
          </li>
        ))}
      </ol>

      <p className="row">
        <button type="button" onClick={() => append(emptyItem())}>
          Add item
        </button>
      </p>

      <OrderTotal items={items} />

      {placedId ? <p role="status">Order #{placedId} placed</p> : null}

      <button type="submit">Place order</button>
    </form>
  );
}
