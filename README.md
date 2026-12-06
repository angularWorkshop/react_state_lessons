# RTK Query: createApi, Endpoints and Hooks

Lesson branch for the EduTec course "State management in React".

## Goal

Describe a books API with createApi and fetchBaseQuery, wire it into the store and build a list and a details view on the generated hooks.

## Requirements

- `booksApi` uses `fetchBaseQuery({ baseUrl: API_URL })` with `reducerPath: 'booksApi'`
- `getBooks(genre)` requests `books` without a query string for `all` and `books?genre=<genre>` otherwise; `getBook(id)` requests `books/<id>`
- `makeStore` registers `booksApi.reducer` and `booksApi.middleware`
- `BookList` shows `Loading books…` until the current genre has data and never shows books of the previous genre
- `Refresh` refetches in the background: the list stays, `Updating…` is shown and the button is disabled
- errors render as `Could not load books: HTTP <status>` or `Could not load books: network error`; with no data the button reads `Retry`
- `BookDetails` shows `Loading details…`, the book, `Book not found` for 404 or `Could not load the book`

## Files to edit

- `src/services/books-api.ts`
- `src/app/store.ts`
- `src/components/book-list.tsx`
- `src/components/book-details.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
