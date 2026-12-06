import { useState, type FormEvent, type ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { BookItem } from './book-item';
import { selectBookCount, selectFilter, selectLoadStatus, selectVisibleBookIds } from './books-selectors';
import { bookAdded, filterChanged, finishedRemoved, shelfCleared, type BookFilter } from './books-slice';

const FILTERS: BookFilter[] = ['all', 'want', 'reading', 'done'];

function AddBookForm(): ReactElement {
  const dispatch = useAppDispatch();
  const [isbn, setIsbn] = useState('');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    dispatch(bookAdded({ isbn, title, author }));
    setIsbn('');
    setTitle('');
    setAuthor('');
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <input aria-label="ISBN" value={isbn} onChange={(event) => setIsbn(event.target.value)} />
      <input aria-label="Title" value={title} onChange={(event) => setTitle(event.target.value)} />
      <input aria-label="Author" value={author} onChange={(event) => setAuthor(event.target.value)} />
      <button type="submit">Add book</button>
    </form>
  );
}

function BookList(): ReactElement {
  const ids = useAppSelector(selectVisibleBookIds);
  return (
    <ul aria-label="Books">
      {ids.map((isbn) => (
        <BookItem key={isbn} isbn={isbn} />
      ))}
    </ul>
  );
}

export function BooksPage(): ReactElement {
  const dispatch = useAppDispatch();
  const filter = useAppSelector(selectFilter);
  const count = useAppSelector(selectBookCount);
  const loadStatus = useAppSelector(selectLoadStatus);

  return (
    <section>
      <AddBookForm />
      <div className="row" role="group" aria-label="Filter">
        {FILTERS.map((value) => (
          <button key={value} type="button" aria-pressed={filter === value} onClick={() => dispatch(filterChanged(value))}>
            {value}
          </button>
        ))}
      </div>
      {loadStatus === 'loading' ? <p className="muted">Loading…</p> : <BookList />}
      <div className="row">
        <span data-testid="book-count">{count} books</span>
        <button type="button" onClick={() => dispatch(finishedRemoved())}>
          Remove finished
        </button>
        <button type="button" onClick={() => dispatch(shelfCleared())}>
          Clear shelf
        </button>
      </div>
    </section>
  );
}
