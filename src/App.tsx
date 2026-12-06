import type { ReactElement } from 'react';

import { FilterBar } from './components/filter-bar';
import { TaskList } from './components/task-list';
import { TaskStats } from './components/task-stats';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Zustand tasks</h1>
      <FilterBar />
      <TaskStats />
      <TaskList />
    </main>
  );
}
