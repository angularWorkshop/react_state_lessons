import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { Board } from './features/tasks/board';

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Project board</h1>
        <Board />
      </main>
    </Provider>
  );
}
