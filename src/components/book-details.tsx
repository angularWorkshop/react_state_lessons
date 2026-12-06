import type { ReactElement } from 'react';

import { useGetBookQuery } from '../services/books-api';

// TODO: handle loading and errors: "Loading details…", "Book not found" for 404,
// "Could not load the book" for anything else. Show the book of the current id only.

export function BookDetails({ id }: { id: number }): ReactElement {
  const { data: book } = useGetBookQuery(id);

  if (!book) return <p>Loading details…</p>;

  return (
    <article aria-label="Book details">
      <h2>{book.title}</h2>
      <p>
        {book.author}, {book.year}
      </p>
    </article>
  );
}
