import { createMockServer } from './mock-server';

// The API lives on its own origin. fetchBaseQuery needs an absolute URL here:
// in tests there is no page origin to resolve "/api/..." against.
export const API_URL = 'https://api.books.test/v1/';

export type Genre = 'all' | 'fantasy' | 'sci-fi' | 'poetry';

export interface Book {
  id: number;
  title: string;
  author: string;
  genre: Exclude<Genre, 'all'>;
  year: number;
}

export const BOOKS: Book[] = [
  { id: 1, title: 'The Hobbit', author: 'J. R. R. Tolkien', genre: 'fantasy', year: 1937 },
  { id: 2, title: 'Dune', author: 'Frank Herbert', genre: 'sci-fi', year: 1965 },
  { id: 3, title: 'Earthsea', author: 'Ursula K. Le Guin', genre: 'fantasy', year: 1968 },
  { id: 4, title: 'Solaris', author: 'Stanisław Lem', genre: 'sci-fi', year: 1961 },
  { id: 5, title: 'Neuromancer', author: 'William Gibson', genre: 'sci-fi', year: 1984 },
];

export function createBooksBackend() {
  return createMockServer(API_URL, {
    'GET /books': ({ query }) => {
      const genre = query.get('genre');
      return { body: genre ? BOOKS.filter((book) => book.genre === genre) : BOOKS };
    },
    'GET /books/:id': ({ params }) => {
      const book = BOOKS.find((item) => item.id === Number(params.id));
      return book ? { body: book } : { status: 404, body: { message: 'Book not found' } };
    },
  });
}

/** Dev preview only: answer API requests in the browser without a real backend. */
export function installDemoBackend(): void {
  const backend = createBooksBackend();
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    return url.startsWith(API_URL) ? backend.fetch(input, init) : realFetch(input, init);
  };
}
