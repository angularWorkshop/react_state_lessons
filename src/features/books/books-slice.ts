import { createEntityAdapter, createSlice, type PayloadAction, type Update } from '@reduxjs/toolkit';

export type ReadingStatus = 'want' | 'reading' | 'done';
export type BookFilter = 'all' | ReadingStatus;
export type LoadStatus = 'idle' | 'loading' | 'succeeded';

export interface Book {
  isbn: string;
  title: string;
  author: string;
  status: ReadingStatus;
  rating?: number;
}

export interface NewBook {
  isbn: string;
  title: string;
  author: string;
}

// TODO: create the adapter. The id of a book is its ISBN:
//   export const booksAdapter = createEntityAdapter({ selectId: (book: Book) => book.isbn });
// and build the initial state with booksAdapter.getInitialState({ loadStatus: ..., filter: ... }).
const initialState = {
  ids: [] as string[],
  entities: {} as Record<string, Book>,
  loadStatus: 'idle' as LoadStatus,
  filter: 'all' as BookFilter,
};

export type BooksState = typeof initialState;

// "978-0-13-468599-1" and "978 0134 685991" are the same book.
export const normalizeIsbn = (isbn: string) => isbn.replace(/[\s-]/g, '');

export const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    bookAdded: {
      reducer(_state, _action: PayloadAction<Book>) {
        // TODO: add the book unless its ISBN or title is empty; an existing ISBN must be ignored
      },
      prepare(input: NewBook) {
        // TODO: normalize the ISBN, trim title and author
        return { payload: { ...input, status: 'want' as ReadingStatus } };
      },
    },
    bookUpdated(_state, _action: PayloadAction<Update<Book, string>>) {
      // TODO: change only the given fields; an unknown id changes nothing
    },
    bookUpserted(_state, _action: PayloadAction<Book>) {
      // TODO: insert a new book or shallow-merge into an existing one
    },
    bookRemoved(_state, _action: PayloadAction<string>) {
      // TODO: remove the book by ISBN
    },
    booksLoading(state) {
      state.loadStatus = 'loading';
    },
    booksReceived(_state, _action: PayloadAction<Book[]>) {
      // TODO: replace ALL books with the received ones and set loadStatus to 'succeeded'
    },
    finishedRemoved(_state) {
      // TODO: remove every book with status 'done'
    },
    shelfCleared(_state) {
      // TODO: remove all books, keep loadStatus and filter
    },
    filterChanged(state, action: PayloadAction<BookFilter>) {
      state.filter = action.payload;
    },
  },
});

export const {
  bookAdded,
  bookUpdated,
  bookUpserted,
  bookRemoved,
  booksLoading,
  booksReceived,
  finishedRemoved,
  shelfCleared,
  filterChanged,
} = booksSlice.actions;

export type BookUpdate = Update<Book, string>;
