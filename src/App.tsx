import type { ReactElement } from 'react';

import { Chat } from './components/chat';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Optimistic chat</h1>
      <p className="muted">Messages with the word “fail” are rejected by the server.</p>
      <Chat />
    </main>
  );
}
