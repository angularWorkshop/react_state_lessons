import type { Dispatch, ReactElement } from 'react';

import type { FeedAction } from '../feed/feed-reducer';
import type { NormalizedFeed } from '../feed/types';

interface PostCardProps {
  feed: NormalizedFeed;
  postId: string;
  dispatch: Dispatch<FeedAction>;
}

// Rendering joins tables by id: the name always comes from users.byId, so it is never stale.
export function PostCard({ feed, postId, dispatch }: PostCardProps): ReactElement | null {
  const post = feed.posts.byId[postId];
  if (!post) {
    return null;
  }
  const userName = (id: string) => feed.users.byId[id]?.name ?? 'Unknown';

  return (
    <article aria-label={post.title} className="card">
      <h2>{post.title}</h2>
      <p className="muted">by {userName(post.authorId)}</p>
      <p className="muted">{post.commentIds.length} comments</p>
      <ul>
        {post.commentIds.map((commentId) => {
          const comment = feed.comments.byId[commentId];
          if (!comment) {
            return null;
          }
          return (
            <li key={commentId}>
              <span>
                {userName(comment.authorId)}: {comment.text}
              </span>{' '}
              <button
                type="button"
                aria-label={`Remove comment ${commentId}`}
                onClick={() => dispatch({ type: 'commentRemoved', commentId })}
              >
                Remove
              </button>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
