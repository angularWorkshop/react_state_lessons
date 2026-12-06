import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactElement } from 'react';

import { TeamPage } from './components/team-page';

export function App(): ReactElement {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <main className="page">
        <h1>Teams</h1>
        <TeamPage />
      </main>
    </QueryClientProvider>
  );
}
