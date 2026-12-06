# React Hook Form: useFieldArray

Lesson branch for the EduTec course "State management in React".

## Goal

Build an order form with a dynamic list of rows: add, remove and reorder them, validate each row and the list as a whole, and show a live total without re-rendering the whole form.

## Requirements

- `orderSchema` checks every row (`Choose a product`, `Enter a quantity`, `Whole numbers only`, `At least 1`, `At most 99`) and the list (`Add at least one item`, `Each product can be added only once`)
- rows come from `useFieldArray` and use `field.id` as the key, so remove and move keep each row's values
- `Add item` appends `{ sku: '', quantity: 1 }` and focuses its product; `Move item N up/down` are disabled at the edges; `Remove item N` can empty the list (`No items yet`)
- the list-level error is shown in a `role="alert"` block, both when the list is empty and when it has rows
- row errors are shown in their row and mark the field with `aria-invalid`
- `OrderTotal` reads the rows with `useWatch` and shows `Total: $X.XX`; an empty quantity counts as zero
- typing in a row re-renders `OrderTotal` but not `OrderForm` (no `watch()` in the form)
- after `ordersApi.placeOrder` the form shows `Order #<id> placed` and resets to one empty row

## Files to edit

- `src/order/schema.ts`
- `src/components/order-form.tsx`
- `src/components/order-total.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
