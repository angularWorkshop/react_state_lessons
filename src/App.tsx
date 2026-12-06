import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactElement } from 'react';

import { TodoList } from './components/todo-list';

export function App(): ReactElement {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <main className="page">
        <h1>Optimistic todos</h1>
        <TodoList />
      </main>
    </QueryClientProvider>
  );
}
