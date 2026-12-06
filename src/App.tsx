import { QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactElement } from 'react';

import { Dashboard } from './components/dashboard';
import { createQueryClient } from './query-client';

export function App(): ReactElement {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <main className="page">
        <h1>Dashboard</h1>
        <Dashboard />
      </main>
    </QueryClientProvider>
  );
}
