import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { TodosPage } from './features/todos/todos-page';

export function App(): ReactElement {
  // One store per App instance (lazy useState initializer runs once).
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Redux Toolkit todos</h1>
        <TodosPage />
      </main>
    </Provider>
  );
}
