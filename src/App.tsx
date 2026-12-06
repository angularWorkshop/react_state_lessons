import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { CartLines } from './features/cart/cart-lines';
import { CartSummary } from './features/cart/cart-summary';
import { CategoryTabs } from './features/catalog/category-tabs';
import { ProductList } from './features/catalog/product-list';

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Gadget shop</h1>
        <CategoryTabs />
        <ProductList />
        <h2>Cart</h2>
        <CartSummary />
        <CartLines />
      </main>
    </Provider>
  );
}
