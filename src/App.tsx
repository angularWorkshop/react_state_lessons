import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { ShoppingList } from './components/shopping-list';
import { installDemoBackend } from './server/shopping-backend';

if (import.meta.env.MODE !== 'test') installDemoBackend();

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Shopping</h1>
        <ShoppingList listId="home" />
        <ShoppingList listId="office" />
      </main>
    </Provider>
  );
}
