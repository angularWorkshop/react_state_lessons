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

// The id of a book is its ISBN, not an `id` field.
export const booksAdapter = createEntityAdapter({ selectId: (book: Book) => book.isbn });

// { ids: [], entities: {} } plus the fields that are not entities.
const initialState = booksAdapter.getInitialState({
  loadStatus: 'idle' as LoadStatus,
  filter: 'all' as BookFilter,
});

export type BooksState = typeof initialState;

export const normalizeIsbn = (isbn: string) => isbn.replace(/[\s-]/g, '');

export const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    bookAdded: {
      reducer(state, action: PayloadAction<Book>) {
        if (!action.payload.isbn || !action.payload.title) return;
        // addOne ignores an ISBN that is already on the shelf.
        booksAdapter.addOne(state, action.payload);
      },
      prepare(input: NewBook) {
        return {
          payload: {
            isbn: normalizeIsbn(input.isbn),
            title: input.title.trim(),
            author: input.author.trim(),
            status: 'want' as ReadingStatus,
          },
        };
      },
    },
    // Adapter methods have the (state, action) signature of a case reducer and can be used directly.
    bookUpdated: booksAdapter.updateOne,
    bookUpserted: booksAdapter.upsertOne,
    bookRemoved: booksAdapter.removeOne,
    booksLoading(state) {
      state.loadStatus = 'loading';
    },
    booksReceived(state, action: PayloadAction<Book[]>) {
      booksAdapter.setAll(state, action.payload);
      state.loadStatus = 'succeeded';
    },
    finishedRemoved(state) {
      const finished = state.ids.filter((isbn) => state.entities[isbn]!.status === 'done');
      booksAdapter.removeMany(state, finished);
    },
    shelfCleared(state) {
      booksAdapter.removeAll(state);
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
