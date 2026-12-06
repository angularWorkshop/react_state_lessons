# Redux Toolkit: CRUD with createEntityAdapter

Lesson branch for the EduTec course "State management in React".

## Goal

Store a bookshelf as normalized `{ ids, entities }` with `createEntityAdapter`, next to extra fields `loadStatus` and `filter`.

## Requirements

- the adapter uses the normalized ISBN as the id (`selectId`), the initial state comes from `getInitialState({ loadStatus, filter })`
- `bookAdded` (with `prepare`) ignores duplicates and books without ISBN or title
- `bookUpdated`, `bookUpserted`, `bookRemoved`, `booksReceived`, `finishedRemoved`, `shelfCleared` use adapter methods; no-op updates keep the same state object
- selectors come from `booksAdapter.getSelectors((state: RootState) => state.books)`
- `selectVisibleBookIds` is memoized and keeps the ids array while books are only edited
- `BookItem` subscribes to one book with `selectBookById`, so editing a book re-renders one row

## Files to edit

- `src/features/books/books-slice.ts`
- `src/features/books/books-selectors.ts`
- `src/features/books/book-item.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
