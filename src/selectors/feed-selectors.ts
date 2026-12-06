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

// TODO: return this shared array for an author without posts.
export const EMPTY_IDS: readonly string[] = Object.freeze([]);

export const selectPostIds = (state: FeedState): string[] => state.posts.allIds;

export const selectPostById = (state: FeedState, postId: string): Post | undefined => state.posts.byId[postId];

// TODO: the input selector takes the whole state, so the view is rebuilt after ANY change.
// Take only what the view depends on: the post itself and the user who wrote it.
export function makeSelectPostView(): MemoizedSelector<[FeedState, string], PostView | null> {
  return createSelector([(state: FeedState) => state, (_state: FeedState, postId: string) => postId], (state, postId) => {
    const post = state.posts.byId[postId];
    if (!post) {
      return null;
    }
    return {
      id: post.id,
      title: post.title,
      authorName: state.users.byId[post.authorId]?.name ?? 'Unknown',
      commentCount: post.commentIds.length,
      likes: post.likes,
    };
  });
}

// TODO: an author without posts must get EMPTY_IDS, not a fresh [].
export function makeSelectPostsByAuthor(): MemoizedSelector<[FeedState, string], readonly string[]> {
  return createSelector(
    [(state: FeedState) => state.posts, (_state: FeedState, authorId: string) => authorId],
    (posts, authorId) => posts.allIds.filter((id) => posts.byId[id]?.authorId === authorId),
  );
}

// TODO: sort by postCount descending, then by name; depend on users and posts only.
export const selectAuthorStats = createSelector([(state: FeedState) => state], (state): AuthorStat[] =>
  state.users.allIds.map((id) => ({
    id,
    name: state.users.byId[id]!.name,
    postCount: state.posts.allIds.filter((postId) => state.posts.byId[postId]!.authorId === id).length,
  })),
);
