import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore, type AppStore } from './app/store';
import { CartPanel } from './features/cart/cart-panel';
import { ProductList } from './features/catalog/product-list';

export function App({ store: providedStore }: { store?: AppStore }): ReactElement {
  const [store] = useState(() => providedStore ?? makeStore());

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Shop</h1>
        <ProductList />
        <CartPanel />
      </main>
    </Provider>
  );
}
