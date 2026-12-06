import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactElement } from 'react';

import { ProductsPage } from './components/products-page';

export function App(): ReactElement {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <main className="page">
        <h1>Query keys</h1>
        <ProductsPage />
      </main>
    </QueryClientProvider>
  );
}
