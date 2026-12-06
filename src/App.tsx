import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { BookDetails } from './components/book-details';
import { BookList } from './components/book-list';
import { installDemoBackend, type Genre } from './server/books-backend';

if (import.meta.env.MODE !== 'test') installDemoBackend();

const GENRES: Genre[] = ['all', 'fantasy', 'sci-fi', 'poetry'];

export function App(): ReactElement {
  const [store] = useState(makeStore);
  const [genre, setGenre] = useState<Genre>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Books</h1>
        <label className="row">
          Genre
          <select aria-label="Genre" value={genre} onChange={(event) => setGenre(event.target.value as Genre)}>
            {GENRES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <BookList genre={genre} onSelect={setSelectedId} />
        {selectedId === null ? <p className="muted">Pick a book</p> : <BookDetails id={selectedId} />}
      </main>
    </Provider>
  );
}
