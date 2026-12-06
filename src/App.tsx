import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { IssueTable } from './components/issue-table';

const queryClient = new QueryClient();

export function App(): ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <main className="page">
        <h1>Issues</h1>
        <IssueTable />
      </main>
    </QueryClientProvider>
  );
}
