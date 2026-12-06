// TODO: find and fix. See the note in catalog-slice.ts.
import type { Product } from '../../api/shop-api';
import type { RootState } from '../../app/store';
import type { SortOrder } from './catalog-slice';

export const selectProducts = (state: RootState) => state.catalog.items;
export const selectQuery = (state: RootState) => state.catalog.query;
export const selectCategory = (state: RootState) => state.catalog.category;
export const selectSort = (state: RootState) => state.catalog.sort;

function sortProducts(products: Product[], sort: SortOrder): Product[] {
  if (sort === 'featured') return products;
  const direction = sort === 'price-asc' ? 1 : -1;
  return products.sort((a, b) => (a.price - b.price) * direction);
}

export const selectVisibleProducts = (state: RootState): Product[] => {
  const items = selectProducts(state);
  const category = selectCategory(state);
  const needle = selectQuery(state).trim().toLowerCase();
  // No filters: skip the copy.
  const filtered =
    needle || category !== 'all'
      ? items.filter(
          (product) =>
            (category === 'all' || product.category === category) && product.title.toLowerCase().includes(needle),
        )
      : items;
  return sortProducts(filtered, selectSort(state));
};
