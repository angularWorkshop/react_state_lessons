import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactElement } from 'react';

import { ArticlePager } from './components/article-pager';

export function App(): ReactElement {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <main className="page">
        <h1>Articles</h1>
        <ArticlePager />
      </main>
    </QueryClientProvider>
  );
}
