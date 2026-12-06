import { setupListeners } from '@reduxjs/toolkit/query';
import { useEffect, useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { BookShelf } from './features/books/book-shelf';
import { loadPreferences } from './features/preferences/preferences-slice';

export function App(): ReactElement {
  const [store] = useState(() => {
    const preferences = loadPreferences();
    return makeStore(preferences ? { preferences } : undefined);
  });

  // Global side effects live here, next to the app, not inside makeStore:
  // setupListeners subscribes to window focus/online events and returns the cleanup.
  useEffect(() => setupListeners(store.dispatch), [store]);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Bookshelf</h1>
        <BookShelf />
      </main>
    </Provider>
  );
}
