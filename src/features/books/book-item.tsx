import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectAllBooks } from './books-selectors';
import { bookRemoved, bookUpdated, type ReadingStatus } from './books-slice';

const STATUSES: ReadingStatus[] = ['want', 'reading', 'done'];

export function BookItem({ isbn }: { isbn: string }): ReactElement | null {
  const dispatch = useAppDispatch();
  // TODO: a row must subscribe to ONE book (selectBookById), not to the whole list.
  const book = useAppSelector(selectAllBooks).find((item) => item.isbn === isbn);
  if (!book) return null;

  return (
    <li className="row">
      <span>
        {book.title} — {book.author}
      </span>
      <select
        aria-label={`Status of ${book.title}`}
        value={book.status}
        onChange={(event) => dispatch(bookUpdated({ id: isbn, changes: { status: event.target.value as ReadingStatus } }))}
      >
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
      <button type="button" aria-label={`Remove ${book.title}`} onClick={() => dispatch(bookRemoved(isbn))}>
        ×
      </button>
    </li>
  );
}
