import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { BooksPage } from './features/books/books-page';

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Bookshelf</h1>
        <BooksPage />
      </main>
    </Provider>
  );
}
