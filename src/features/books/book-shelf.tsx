import { useState, type FormEvent, type ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  favoritesOnlyToggled,
  selectFavoritesOnly,
  selectTheme,
  themeToggled,
} from '../preferences/preferences-slice';
import { bookAdded, favoriteToggled, selectBooks, selectFavoriteCount } from './books-slice';

export function BookShelf(): ReactElement {
  const dispatch = useAppDispatch();
  const books = useAppSelector(selectBooks);
  const favoriteCount = useAppSelector(selectFavoriteCount);
  const theme = useAppSelector(selectTheme);
  const favoritesOnly = useAppSelector(selectFavoritesOnly);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');

  const visible = favoritesOnly ? books.filter((book) => book.favorite) : books;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    dispatch(bookAdded({ title, author }));
    setTitle('');
    setAuthor('');
  }

  return (
    <section aria-label="Bookshelf" data-theme={theme}>
      <div className="row">
        <button type="button" aria-pressed={theme === 'dark'} onClick={() => dispatch(themeToggled())}>
          Dark theme
        </button>
        <label>
          <input type="checkbox" checked={favoritesOnly} onChange={() => dispatch(favoritesOnlyToggled())} />
          Favorites only
        </label>
        <span>Favorites: {favoriteCount}</span>
      </div>

      <ul aria-label="Books">
        {visible.map((book) => (
          <li key={book.id} className="row">
            <span>
              {book.title} — {book.author}
            </span>
            <button
              type="button"
              aria-label={`Favorite ${book.title}`}
              aria-pressed={book.favorite}
              onClick={() => dispatch(favoriteToggled(book.id))}
            >
              {book.favorite ? '★' : '☆'}
            </button>
          </li>
        ))}
      </ul>

      <form className="row" onSubmit={handleSubmit}>
        <input aria-label="Title" value={title} onChange={(event) => setTitle(event.target.value)} />
        <input aria-label="Author" value={author} onChange={(event) => setAuthor(event.target.value)} />
        <button type="submit">Add book</button>
      </form>
    </section>
  );
}
