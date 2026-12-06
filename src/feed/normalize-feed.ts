import { emptyFeed, type ApiPost, type NormalizedFeed } from './types';

// TODO: flatten the nested response into three tables: users, posts, comments.
// - each table is { byId, allIds }; allIds keeps the order of first appearance
// - a post keeps authorId and commentIds, a comment keeps authorId and postId (no nested objects)
// - users repeat across posts and comments: store each one once
// - `comments` can be an empty array or missing completely
// - pages overlap, so the same post can come twice in one response
export function normalizeFeed(_posts: ApiPost[]): NormalizedFeed {
  return emptyFeed();
}
