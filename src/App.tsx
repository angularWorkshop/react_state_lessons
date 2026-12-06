import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactElement } from 'react';

import { CommentFeed } from './components/comment-feed';

export function App(): ReactElement {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <main className="page">
        <h1>Comments</h1>
        <CommentFeed />
      </main>
    </QueryClientProvider>
  );
}
