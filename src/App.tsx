import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactElement } from 'react';

import { createFakeServer } from './api/fake-server';
import { IssuesPage } from './components/issues-page';

// The preview has no real backend: answer /api/* from memory.
const server = createFakeServer(undefined, 300);
const realFetch = window.fetch.bind(window);
window.fetch = (input, init) => (String(input).startsWith('/api/') ? server.fetch(input, init) : realFetch(input, init));

export function App(): ReactElement {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <main className="page">
        <h1>Issues</h1>
        <IssuesPage />
      </main>
    </QueryClientProvider>
  );
}
