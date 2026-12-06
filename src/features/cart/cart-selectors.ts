// TODO: the cart shows correct numbers, but its selectors redo their work after actions
//       that have nothing to do with the cart. Find out why and fix it.
import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';

export interface CartLine {
  productId: string;
  title: string;
  price: number;
  qty: number;
  lineTotal: number;
}

export const selectCartItems = (state: RootState) => state.cart.items;
const selectCatalog = (state: RootState) => state.catalog;

export const selectCartLines = createSelector([selectCartItems, selectCatalog], (items, catalog): CartLine[] =>
  items.flatMap((item) => {
    const product = catalog.products.find((entry) => entry.id === item.productId);
    if (!product) return [];
    return [{ productId: item.productId, title: product.title, price: product.price, qty: item.qty, lineTotal: product.price * item.qty }];
  }),
);

export const selectCartTotal = createSelector([(state: RootState) => state], (state) =>
  selectCartLines(state).reduce((sum, line) => sum + line.lineTotal, 0),
);

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.qty, 0),
);
