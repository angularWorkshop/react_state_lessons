import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactElement } from 'react';

import { ProfileScreen } from './components/profile-screen';

export function App(): ReactElement {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));

  return (
    <QueryClientProvider client={queryClient}>
      <main className="page">
        <h1>Profiles</h1>
        <ProfileScreen />
      </main>
    </QueryClientProvider>
  );
}
