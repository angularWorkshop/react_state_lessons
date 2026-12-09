import type { ReactElement } from 'react';

import type { Genre } from '../server/books-backend';
import { useGetBooksQuery } from '../services/books-api';

interface BookListProps {
  genre: Genre;
  onSelect?: (id: number) => void;
}

// TODO: finish the list. The hook already returns everything you need:
// currentData, isLoading, isFetching, isError, error, refetch.
// The exact texts are listed in the task, under "What the interface needs".

export function BookList({ genre, onSelect }: BookListProps): ReactElement {
  const { data: books, isLoading } = useGetBooksQuery(genre);

  if (isLoading) return <p>Loading books…</p>;

  return (
    <section>
      <ul aria-label="Books">
        {books?.map((book) => (
          <li key={book.id}>
            <button type="button" onClick={() => onSelect?.(book.id)}>
              {book.title}
            </button>{' '}
            <span className="muted">{book.author}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
