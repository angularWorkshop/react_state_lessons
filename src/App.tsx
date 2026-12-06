import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { IssuesScreen } from './components/issues-screen';

const queryClient = new QueryClient();

export function App(): ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <main className="page">
        <h1>Issues</h1>
        <IssuesScreen />
      </main>
    </QueryClientProvider>
  );
}
