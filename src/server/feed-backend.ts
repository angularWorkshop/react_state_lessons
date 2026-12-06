import { createMockServer } from './mock-server';

export const API_URL = 'https://api.feed.test/';
export const PAGE_SIZE = 3;

export type Tag = 'all' | 'react' | 'redux';

export interface Post {
  id: number;
  title: string;
  tag: Exclude<Tag, 'all'>;
  body: string;
}

export interface FeedPage {
  items: Post[];
  page: number;
  hasMore: boolean;
}

const post = (id: number, tag: Post['tag']): Post => ({ id, title: `Post ${id}`, tag, body: `Body of post ${id}` });

const initialPosts = (): Post[] => [
  post(1, 'react'),
  post(2, 'react'),
  post(3, 'redux'),
  post(4, 'react'),
  post(5, 'react'),
  post(6, 'redux'),
  post(7, 'react'),
];

export function createFeedBackend() {
  let posts = initialPosts();
  let unread = 0;

  const server = createMockServer(API_URL, {
    // Newest first, so a post published between two page loads shifts the pages.
    'GET /posts': ({ query }) => {
      const tag = query.get('tag') ?? 'all';
      const page = Number(query.get('page') ?? '1');
      const matching = posts.filter((item) => tag === 'all' || item.tag === tag).sort((a, b) => b.id - a.id);
      const start = (page - 1) * PAGE_SIZE;
      const items = matching.slice(start, start + PAGE_SIZE);
      return { body: { items, page, hasMore: start + PAGE_SIZE < matching.length } satisfies FeedPage };
    },
    'GET /posts/:id': ({ params }) => {
      const found = posts.find((item) => item.id === Number(params.id));
      return found ? { body: found } : { status: 404 };
    },
    'GET /notifications/unread': () => ({ body: { count: unread } }),
  });

  return {
    ...server,
    publish(tag: Post['tag']): Post {
      const created = post(Math.max(...posts.map((item) => item.id)) + 1, tag);
      posts.push(created);
      return created;
    },
    setUnread(count: number): void {
      unread = count;
    },
    reset(): void {
      server.reset();
      posts = initialPosts();
      unread = 0;
    },
  };
}

/** Dev preview only: answer API requests in the browser without a real backend. */
export function installDemoBackend(): void {
  const backend = createFeedBackend();
  setInterval(() => backend.setUnread(Math.floor(Math.random() * 10)), 4000);
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    return url.startsWith(API_URL) ? backend.fetch(input, init) : realFetch(input, init);
  };
}
