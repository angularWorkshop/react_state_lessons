import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { SerializedError } from '@reduxjs/toolkit';
import type { ReactElement } from 'react';

import type { Genre } from '../server/books-backend';
import { useGetBooksQuery } from '../services/books-api';

export function describeError(error: FetchBaseQueryError | SerializedError): string {
  if ('status' in error) {
    return typeof error.status === 'number' ? `HTTP ${error.status}` : 'network error';
  }
  return error.message ?? 'unknown error';
}

interface BookListProps {
  genre: Genre;
  onSelect?: (id: number) => void;
}

export function BookList({ genre, onSelect }: BookListProps): ReactElement {
  const { currentData, isLoading, isFetching, isError, error, refetch } = useGetBooksQuery(genre);

  // `data` would still hold the previous genre while the new one loads; `currentData` would not.
  const books = currentData;
  const waiting = isLoading || (isFetching && !books);

  return (
    <section>
      <div className="row">
        <button type="button" onClick={() => void refetch()} disabled={isFetching}>
          {isError && !books ? 'Retry' : 'Refresh'}
        </button>
        {isFetching && books ? <span className="muted">Updating…</span> : null}
      </div>
      {isError && error ? <p role="alert" className="error">Could not load books: {describeError(error)}</p> : null}
      {waiting ? <p>Loading books…</p> : null}
      {books && books.length === 0 ? <p>No books in this genre</p> : null}
      {books && books.length > 0 ? (
        <ul aria-label="Books">
          {books.map((book) => (
            <li key={book.id}>
              <button type="button" onClick={() => onSelect?.(book.id)}>
                {book.title}
              </button>{' '}
              <span className="muted">{book.author}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
