import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { UsersPage } from './features/users/users-page';
import { installDemoBackend } from './server/users-backend';

if (import.meta.env.MODE !== 'test') installDemoBackend();

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Team</h1>
        <UsersPage />
      </main>
    </Provider>
  );
}
