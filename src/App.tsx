import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { TicketsPage } from './features/tickets/tickets-page';

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Support queue</h1>
        <TicketsPage />
      </main>
    </Provider>
  );
}
