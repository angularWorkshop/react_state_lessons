import type { ReactElement } from 'react';

import { CartProvider } from './cart/cart-context';
import { CartSummary } from './components/cart-summary';
import { ProductList } from './components/product-list';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Coffee cart</h1>
      <CartProvider>
        <ProductList />
        <CartSummary />
      </CartProvider>
    </main>
  );
}
