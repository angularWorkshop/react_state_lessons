import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { Feed } from './components/feed';
import { PostDetails } from './components/post-details';
import { UnreadBadge } from './components/unread-badge';
import { installDemoBackend } from './server/feed-backend';

if (import.meta.env.MODE !== 'test') installDemoBackend();

export function App(): ReactElement {
  const [store] = useState(makeStore);
  const [openId, setOpenId] = useState<number | null>(null);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Feed</h1>
        <UnreadBadge />
        <Feed onOpen={setOpenId} />
        <PostDetails id={openId} />
      </main>
    </Provider>
  );
}
