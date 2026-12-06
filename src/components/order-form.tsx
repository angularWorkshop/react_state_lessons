import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ReactElement } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

import { CATALOG, ordersApi } from '../api/orders';
import { useRenderCount } from '../lib/render-count';
import { defaultOrderValues, emptyItem, orderSchema, type OrderInput, type OrderValues } from '../order/schema';
import { OrderTotal } from './order-total';

export function OrderForm(): ReactElement {
  useRenderCount('OrderForm');
  const [placedId, setPlacedId] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OrderInput, unknown, OrderValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: defaultOrderValues,
  });
  const { fields, append, remove, move } = useFieldArray({ control, name: 'items' });

  async function onSubmit(values: OrderValues): Promise<void> {
    setPlacedId(null);
    const { id } = await ordersApi.placeOrder(values);
    reset();
    setPlacedId(id);
  }

  // A list-level error usually lands in `items.root`. If the list was empty from the very start
  // (no row was ever registered), the resolver puts it into `items` itself. Read both.
  const listError = errors.items?.root?.message ?? errors.items?.message;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {fields.length === 0 ? (
        <p className="muted">No items yet</p>
      ) : (
        <ol aria-label="Order items">
          {fields.map((field, index) => {
            const number = index + 1;
            const skuError = errors.items?.[index]?.sku?.message;
            const quantityError = errors.items?.[index]?.quantity?.message;
            return (
              // field.id, not index: after remove/move React must move the inputs together with their values.
              <li key={field.id} className="row">
                <select
                  aria-label={`Product ${number}`}
                  aria-invalid={skuError ? true : undefined}
                  {...register(`items.${index}.sku`)}
                >
                  <option value="">Choose a product</option>
                  {CATALOG.map((product) => (
                    <option key={product.sku} value={product.sku}>
                      {product.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  aria-label={`Quantity ${number}`}
                  aria-invalid={quantityError ? true : undefined}
                  {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                />
                <button
                  type="button"
                  aria-label={`Move item ${number} up`}
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Move item ${number} down`}
                  disabled={index === fields.length - 1}
                  onClick={() => move(index, index + 1)}
                >
                  ↓
                </button>
                <button type="button" aria-label={`Remove item ${number}`} onClick={() => remove(index)}>
                  ✕
                </button>
                {skuError ? <span className="error">{skuError}</span> : null}
                {quantityError ? <span className="error">{quantityError}</span> : null}
              </li>
            );
          })}
        </ol>
      )}

      {listError ? (
        <p role="alert" className="error">
          {listError}
        </p>
      ) : null}

      <p className="row">
        <button type="button" onClick={() => append(emptyItem())}>
          Add item
        </button>
      </p>

      <OrderTotal control={control} />

      {placedId ? <p role="status">Order #{placedId} placed</p> : null}

      <button type="submit" disabled={isSubmitting}>
        Place order
      </button>
    </form>
  );
}
