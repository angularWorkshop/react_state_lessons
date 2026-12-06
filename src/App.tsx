import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { TaskDetails } from './components/task-details';
import { TaskList } from './components/task-list';
import { installDemoBackend } from './server/tasks-backend';

if (import.meta.env.MODE !== 'test') installDemoBackend();

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Tasks</h1>
        <TaskList />
        <h2>Pinned</h2>
        <TaskDetails id={1} />
        <TaskDetails id={2} />
      </main>
    </Provider>
  );
}
