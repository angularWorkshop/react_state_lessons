# Where to Store 1: Derived State Instead of Copies

Lesson branch for the EduTec course "State management in React".

## Goal

Keep only the minimal state (query, in-stock flag, sort order, selected id) and compute the visible list, the counter and the selected product during render.

## Requirements

- implement `filterProducts(products, query, inStockOnly)` as a pure function (case-insensitive, trims the query)
- implement `sortProducts(products, sortBy)` without mutating the input: `featured` keeps the order, `name` sorts A→Z, `price` from cheap to expensive
- store the selected product as an id; while it is filtered out the details show `Nothing selected`, after `Reset filters` the selection comes back
- no `useEffect` in `App.tsx` and exactly four `useState` calls
- show `Showing N of M` and the `No products found` message; `Reset filters` clears both the query and the checkbox

## Files to edit

- `src/filter-products.ts`
- `src/App.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
