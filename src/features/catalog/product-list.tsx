import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { addedToCart } from '../cart/cart-slice';
import { selectSearch, selectSortByPrice, selectVisibleProducts } from './catalog-selectors';
import { searchChanged, sortToggled } from './catalog-slice';

export function ProductList(): ReactElement {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectVisibleProducts);
  const search = useAppSelector(selectSearch);
  const sortByPrice = useAppSelector(selectSortByPrice);

  return (
    <section>
      <div className="row">
        <input aria-label="Search" value={search} onChange={(event) => dispatch(searchChanged(event.target.value))} />
        <button type="button" aria-pressed={sortByPrice} onClick={() => dispatch(sortToggled())}>
          Sort by price
        </button>
      </div>
      <ul aria-label="Products">
        {products.map((product) => (
          <li key={product.id} className="row">
            <span>{product.title}</span>
            <span className="muted">{product.price.toFixed(2)}</span>
            <button type="button" aria-label={`Add ${product.title}`} onClick={() => dispatch(addedToCart(product.id))}>
              Add
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
