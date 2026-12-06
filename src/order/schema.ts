import { z } from 'zod';

// TODO: rules for one row:
//   sku — 'Choose a product';
//   quantity — 'Enter a quantity' (an empty number input with valueAsNumber gives NaN),
//   'Whole numbers only', 'At least 1', 'At most 99'.
export const orderItemSchema = z.object({
  sku: z.string(),
  quantity: z.number(),
});

// TODO: rules for the whole list: 'Add at least one item' and
// 'Each product can be added only once' (rows without a product are not duplicates).
// These errors belong to the list, not to a row.
export const orderSchema = z.object({
  items: z.array(orderItemSchema),
});

export type OrderInput = z.input<typeof orderSchema>;
export type OrderValues = z.output<typeof orderSchema>;
export type OrderItem = OrderInput['items'][number];

export const emptyItem = (): OrderItem => ({ sku: '', quantity: 1 });

export const defaultOrderValues: OrderInput = { items: [emptyItem()] };
