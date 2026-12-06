import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Profiler } from 'react';
import { Provider } from 'react-redux';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { BookItem } from '../../src/features/books/book-item';
import {
  selectAllBooks,
  selectBookById,
  selectBookCount,
  selectBookIds,
  selectVisibleBookIds,
} from '../../src/features/books/books-selectors';
import {
  bookAdded,
  bookRemoved,
  booksLoading,
  booksReceived,
  bookUpdated,
  bookUpserted,
  filterChanged,
  finishedRemoved,
  shelfCleared,
  type Book,
} from '../../src/features/books/books-slice';

type Store = ReturnType<typeof makeStore>;

const DDIA: Book = { isbn: '9781449373320', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', status: 'reading', rating: 5 };
const REFACTORING: Book = { isbn: '9780134757599', title: 'Refactoring', author: 'Martin Fowler', status: 'done' };
const SICP: Book = { isbn: '9780262510875', title: 'SICP', author: 'Abelson, Sussman', status: 'want' };

function shelf(...books: Book[]): Store {
  const store = makeStore();
  store.dispatch(booksReceived(books));
  return store;
}

const titles = (store: Store) => selectAllBooks(store.getState()).map((book) => book.title);

describe('T16.1 — adapter state', () => {
  it('starts with normalized ids/entities plus loadStatus and filter', () => {
    expect(makeStore().getState().books).toEqual({ ids: [], entities: {}, loadStatus: 'idle', filter: 'all' });
  });

  it('bookAdded uses the normalized ISBN as the id, trims fields and starts with status "want"', () => {
    const store = makeStore();
    store.dispatch(bookAdded({ isbn: '978-0-13-468599-1', title: '  Effective Java ', author: ' Joshua Bloch ' }));

    const { ids, entities } = store.getState().books;
    expect(ids).toEqual(['9780134685991']);
    expect(entities['9780134685991']).toEqual({ isbn: '9780134685991', title: 'Effective Java', author: 'Joshua Bloch', status: 'want' });
  });

  it('bookAdded ignores an ISBN that is already on the shelf and books without ISBN or title', () => {
    const store = shelf(SICP);
    store.dispatch(bookAdded({ isbn: '978 0262 510875', title: 'Another SICP', author: 'Someone' }));
    store.dispatch(bookAdded({ isbn: '', title: 'No ISBN', author: 'Anon' }));
    store.dispatch(bookAdded({ isbn: '123', title: '   ', author: 'Anon' }));

    expect(titles(store)).toEqual(['SICP']);
  });
});

describe('T16.1 — CRUD', () => {
  it('bookUpdated changes only the given fields and ignores unknown ids', () => {
    const store = shelf(DDIA, SICP);
    store.dispatch(bookUpdated({ id: SICP.isbn, changes: { status: 'reading' } }));
    expect(selectBookById(store.getState(), SICP.isbn)).toEqual({ ...SICP, status: 'reading' });

    const before = store.getState();
    store.dispatch(bookUpdated({ id: 'missing', changes: { status: 'done' } }));
    expect(store.getState()).toBe(before);
  });

  it('bookUpserted inserts new books and shallow-merges existing ones', () => {
    const store = shelf(DDIA);
    const { rating: _rating, ...withoutRating } = DDIA;

    store.dispatch(bookUpserted({ ...withoutRating, title: 'DDIA', status: 'done' }));
    store.dispatch(bookUpserted(SICP));

    // fields missing in the incoming object (rating) survive the merge
    expect(selectBookById(store.getState(), DDIA.isbn)).toEqual({ ...DDIA, title: 'DDIA', status: 'done' });
    expect(selectBookCount(store.getState())).toBe(2);
  });

  it('bookRemoved deletes the id and the entity, an unknown id keeps the state', () => {
    const store = shelf(DDIA, REFACTORING, SICP);
    store.dispatch(bookRemoved(REFACTORING.isbn));

    expect(selectBookIds(store.getState())).toEqual([DDIA.isbn, SICP.isbn]);
    expect(store.getState().books.entities[REFACTORING.isbn]).toBeUndefined();

    const before = store.getState();
    store.dispatch(bookRemoved('missing'));
    expect(store.getState()).toBe(before);
  });

  it('booksReceived replaces the whole shelf and marks loading as finished, the filter stays', () => {
    const store = shelf(DDIA);
    store.dispatch(filterChanged('want'));
    store.dispatch(booksLoading());
    expect(store.getState().books.loadStatus).toBe('loading');

    store.dispatch(booksReceived([SICP, REFACTORING]));

    expect(titles(store)).toEqual(['SICP', 'Refactoring']);
    expect(store.getState().books.loadStatus).toBe('succeeded');
    expect(store.getState().books.filter).toBe('want');
  });

  it('finishedRemoved removes every finished book, shelfCleared removes all books but keeps the filter', () => {
    const store = shelf(DDIA, REFACTORING, SICP, { ...SICP, isbn: '1', title: 'Done too', status: 'done' });
    store.dispatch(finishedRemoved());
    expect(titles(store)).toEqual(['Designing Data-Intensive Applications', 'SICP']);

    store.dispatch(filterChanged('reading'));
    store.dispatch(shelfCleared());
    expect(store.getState().books).toMatchObject({ ids: [], entities: {}, filter: 'reading' });
  });
});

describe('T16.1 — selectors', () => {
  it('selectVisibleBookIds filters by status and keeps the ids array while books are only edited', () => {
    const store = shelf(DDIA, REFACTORING, SICP);
    const all = selectVisibleBookIds(store.getState());
    expect(all).toEqual([DDIA.isbn, REFACTORING.isbn, SICP.isbn]);

    store.dispatch(bookUpdated({ id: SICP.isbn, changes: { title: 'Structure and Interpretation' } }));
    expect(selectVisibleBookIds(store.getState())).toBe(all);

    store.dispatch(filterChanged('done'));
    expect(selectVisibleBookIds(store.getState())).toEqual([REFACTORING.isbn]);
  });

  it('editing one book re-renders only its BookItem', () => {
    const store = shelf(DDIA, SICP);
    const renders: Record<string, number> = {};
    render(
      <Provider store={store}>
        {[DDIA, SICP].map((book) => (
          <Profiler key={book.isbn} id={book.isbn} onRender={(id) => (renders[id] = (renders[id] ?? 0) + 1)}>
            <BookItem isbn={book.isbn} />
          </Profiler>
        ))}
      </Provider>,
    );
    const before = { ...renders };

    act(() => {
      store.dispatch(bookUpdated({ id: SICP.isbn, changes: { status: 'done' } }));
    });

    expect(renders[DDIA.isbn]).toBe(before[DDIA.isbn]);
    expect(renders[SICP.isbn]).toBeGreaterThan(before[SICP.isbn]!);
    expect(screen.getByRole('combobox', { name: 'Status of SICP' })).toHaveValue('done');
  });
});

describe('T16.1 — UI', () => {
  function addBook(isbn: string, title: string, author: string): void {
    fireEvent.change(screen.getByRole('textbox', { name: 'ISBN' }), { target: { value: isbn } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), { target: { value: title } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Author' }), { target: { value: author } });
    fireEvent.click(screen.getByRole('button', { name: 'Add book' }));
  }

  it('adds, edits, filters and removes books', () => {
    render(<App />);
    addBook('978-1-449-37332-0', 'DDIA', 'Kleppmann');
    addBook('9781449373320', 'Duplicate', 'Nobody');
    addBook('9780262510875', 'SICP', 'Abelson');
    expect(screen.getByTestId('book-count')).toHaveTextContent('2 books');

    fireEvent.change(screen.getByRole('combobox', { name: 'Status of DDIA' }), { target: { value: 'done' } });
    fireEvent.click(screen.getByRole('button', { name: 'done' }));
    const list = screen.getByRole('list', { name: 'Books' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Remove finished' }));
    fireEvent.click(screen.getByRole('button', { name: 'all' }));
    expect(screen.getByText(/SICP/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove SICP' }));
    expect(screen.getByTestId('book-count')).toHaveTextContent('0 books');
  });
});

describe('T16.1 — source checks', () => {
  it('uses createEntityAdapter and its getSelectors instead of hand-written collections', () => {
    const slice = readFileSync(resolve(process.cwd(), 'src/features/books/books-slice.ts'), 'utf8');
    const selectors = readFileSync(resolve(process.cwd(), 'src/features/books/books-selectors.ts'), 'utf8');

    expect(slice).toMatch(/createEntityAdapter\(/);
    expect(slice).toMatch(/getInitialState\(/);
    expect(selectors).toMatch(/getSelectors\(/);
  });
});
