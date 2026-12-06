import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { ExpensesPage } from './features/expenses/expenses-page';

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Expenses</h1>
        <ExpensesPage />
      </main>
    </Provider>
  );
}
