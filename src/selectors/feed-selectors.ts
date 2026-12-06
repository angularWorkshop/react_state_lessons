import type { FeedState, Post } from '../feed/types';
import { createSelector, type MemoizedSelector } from './create-selector';

export interface PostView {
  id: string;
  title: string;
  authorName: string;
  commentCount: number;
  likes: number;
}

export interface AuthorStat {
  id: string;
  name: string;
  postCount: number;
}

// One shared empty array: `[]` would be a new reference on every call.
export const EMPTY_IDS: readonly string[] = Object.freeze([]);

export const selectPostIds = (state: FeedState): string[] => state.posts.allIds;

export const selectPostById = (state: FeedState, postId: string): Post | undefined => state.posts.byId[postId];

const selectAuthorOfPost = (state: FeedState, postId: string) => {
  const post = state.posts.byId[postId];
  return post ? state.users.byId[post.authorId] : undefined;
};

// A factory: every component gets its own cache. One shared selector called with
// different ids would recompute on every call and return a new object each time.
export function makeSelectPostView(): MemoizedSelector<[FeedState, string], PostView | null> {
  return createSelector([selectPostById, selectAuthorOfPost], (post, author) =>
    post
      ? {
          id: post.id,
          title: post.title,
          authorName: author?.name ?? 'Unknown',
          commentCount: post.commentIds.length,
          likes: post.likes,
        }
      : null,
  );
}

export function makeSelectPostsByAuthor(): MemoizedSelector<[FeedState, string], readonly string[]> {
  return createSelector(
    [(state: FeedState) => state.posts, (_state: FeedState, authorId: string) => authorId],
    (posts, authorId) => {
      const ids = posts.allIds.filter((id) => posts.byId[id]?.authorId === authorId);
      return ids.length > 0 ? ids : EMPTY_IDS;
    },
  );
}

export const selectAuthorStats = createSelector(
  [(state: FeedState) => state.users, (state: FeedState) => state.posts],
  (users, posts): AuthorStat[] => {
    const counts = new Map<string, number>();
    for (const id of posts.allIds) {
      const authorId = posts.byId[id]!.authorId;
      counts.set(authorId, (counts.get(authorId) ?? 0) + 1);
    }
    return users.allIds
      .map((id) => ({ id, name: users.byId[id]!.name, postCount: counts.get(id) ?? 0 }))
      .sort((a, b) => b.postCount - a.postCount || a.name.localeCompare(b.name));
  },
);
