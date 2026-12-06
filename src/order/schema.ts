import { z } from 'zod';

export const orderItemSchema = z.object({
  sku: z.string().min(1, 'Choose a product'),
  // An empty <input type="number"> registered with valueAsNumber gives NaN.
  quantity: z
    .number({ error: 'Enter a quantity' })
    .int('Whole numbers only')
    .min(1, 'At least 1')
    .max(99, 'At most 99'),
});

export const orderSchema = z.object({
  items: z
    .array(orderItemSchema)
    .min(1, 'Add at least one item')
    .superRefine((items, ctx) => {
      const seen = new Set<string>();
      for (const item of items) {
        if (!item.sku) continue;
        if (seen.has(item.sku)) {
          // No path: the error belongs to the whole list, not to one row.
          ctx.addIssue({ code: 'custom', message: 'Each product can be added only once' });
          return;
        }
        seen.add(item.sku);
      }
    }),
});

export type OrderInput = z.input<typeof orderSchema>;
export type OrderValues = z.output<typeof orderSchema>;
export type OrderItem = OrderInput['items'][number];

export const emptyItem = (): OrderItem => ({ sku: '', quantity: 1 });

export const defaultOrderValues: OrderInput = { items: [emptyItem()] };
