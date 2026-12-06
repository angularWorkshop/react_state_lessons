// Cursor pagination: a page starts at `cursor` (the index of its first comment)
// and tells where the next and the previous pages start. `null` means there is no such page.

export interface Comment {
  id: number;
  text: string;
}

export interface CommentPage {
  items: Comment[];
  nextCursor: number | null;
  prevCursor: number | null;
}

export const PAGE_SIZE = 3;

export const commentKeys = {
  all: ['comments'] as const,
  feed: () => [...commentKeys.all, 'feed'] as const,
};

export function pageAt(comments: Comment[], cursor: number): CommentPage {
  const next = cursor + PAGE_SIZE;
  return {
    items: comments.slice(cursor, next),
    nextCursor: next < comments.length ? next : null,
    prevCursor: cursor > 0 ? Math.max(0, cursor - PAGE_SIZE) : null,
  };
}

const COMMENTS: Comment[] = Array.from({ length: 14 }, (_, index) => ({
  id: index + 1,
  text: `Comment ${index + 1}`,
}));

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The preview uses this fake; tests replace `fetchPage` with a backend they drive by hand.
export const commentsApi = {
  async fetchPage(cursor: number): Promise<CommentPage> {
    await delay(500);
    return pageAt(COMMENTS, cursor);
  },
};
