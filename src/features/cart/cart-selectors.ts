import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { selectProducts } from '../catalog/catalog-selectors';

export interface CartLine {
  productId: string;
  title: string;
  price: number;
  qty: number;
  lineTotal: number;
}

export const selectCartItems = (state: RootState) => state.cart.items;

// Depends on the products array, not on the whole catalog: typing in the search box does not recompute the cart.
export const selectCartLines = createSelector([selectCartItems, selectProducts], (items, products): CartLine[] =>
  items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product) return [];
    return [{ productId: item.productId, title: product.title, price: product.price, qty: item.qty, lineTotal: product.price * item.qty }];
  }),
);

export const selectCartTotal = createSelector([selectCartLines], (lines) =>
  lines.reduce((sum, line) => sum + line.lineTotal, 0),
);

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.qty, 0),
);
