import { emptyFeed, type ApiPost, type ApiUser, type NormalizedFeed, type Table } from './types';

function addOnce<T extends { id: string }>(table: Table<T>, entity: T): void {
  if (table.byId[entity.id]) {
    return;
  }
  table.byId[entity.id] = entity;
  table.allIds.push(entity.id);
}

export function normalizeFeed(posts: ApiPost[]): NormalizedFeed {
  // The result is built locally, so mutating it here is safe: nobody has seen it yet.
  const feed = emptyFeed();
  const addUser = (user: ApiUser) => addOnce(feed.users, { id: user.id, name: user.name });

  for (const post of posts) {
    if (feed.posts.byId[post.id]) {
      continue; // pages overlap: the same post may come twice
    }
    addUser(post.author);

    const comments = post.comments ?? [];
    for (const comment of comments) {
      addUser(comment.author);
      addOnce(feed.comments, {
        id: comment.id,
        text: comment.text,
        authorId: comment.author.id,
        postId: post.id,
      });
    }

    addOnce(feed.posts, {
      id: post.id,
      title: post.title,
      authorId: post.author.id,
      commentIds: comments.map((comment) => comment.id),
    });
  }

  return feed;
}
