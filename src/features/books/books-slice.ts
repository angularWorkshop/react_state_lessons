import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export interface Book {
  id: string;
  title: string;
  author: string;
  favorite: boolean;
}

export interface BooksState {
  items: Book[];
}

const initialState: BooksState = {
  items: [
    { id: 'b1', title: 'Refactoring', author: 'Martin Fowler', favorite: false },
    { id: 'b2', title: 'The Pragmatic Programmer', author: 'Andy Hunt, Dave Thomas', favorite: true },
  ],
};

export const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    bookAdded: {
      reducer(state, action: PayloadAction<Book>) {
        if (!action.payload.title) return;
        state.items.push(action.payload);
      },
      prepare(input: { title: string; author: string }) {
        return { payload: { id: nanoid(), title: input.title.trim(), author: input.author.trim(), favorite: false } };
      },
    },
    favoriteToggled(state, action: PayloadAction<string>) {
      const book = state.items.find((item) => item.id === action.payload);
      if (book) book.favorite = !book.favorite;
    },
  },
  selectors: {
    selectBooks: (state) => state.items,
    selectFavoriteCount: (state) => state.items.filter((book) => book.favorite).length,
  },
});

export const { bookAdded, favoriteToggled } = booksSlice.actions;
export const { selectBooks, selectFavoriteCount } = booksSlice.selectors;
