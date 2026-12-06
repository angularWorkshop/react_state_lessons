import type { ReactElement } from 'react';

import { useGetBookQuery } from '../services/books-api';

export function BookDetails({ id }: { id: number }): ReactElement {
  const { currentData: book, isFetching, error } = useGetBookQuery(id);

  if (book) {
    return (
      <article aria-label="Book details">
        <h2>{book.title}</h2>
        <p>
          {book.author}, {book.year}
        </p>
      </article>
    );
  }
  if (isFetching) return <p>Loading details…</p>;
  if (error && 'status' in error && error.status === 404) return <p role="alert">Book not found</p>;
  return <p role="alert">Could not load the book</p>;
}
