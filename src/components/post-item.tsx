import type { ReactElement } from 'react';

import { likePost } from '../store/feed-store';
import { useFeedSelector } from '../store/use-feed-selector';

interface PostItemProps {
  id: string;
}

// TODO: this item subscribes to the whole feed and joins the tables during render,
// so every like and every rename re-renders every post.
// - wrap the component in memo
// - create its own selector instance once: useMemo(makeSelectPostView, [])
// - select the view with useFeedSelector((state) => selectPostView(state, id))
export function PostItem({ id }: PostItemProps): ReactElement | null {
  const state = useFeedSelector((feed) => feed);
  const post = state.posts.byId[id];

  if (!post) {
    return null;
  }
  const authorName = state.users.byId[post.authorId]?.name ?? 'Unknown';

  return (
    <article aria-label={post.title} className="card">
      <h2>{post.title}</h2>
      <p className="muted">by {authorName}</p>
      <p className="muted">{post.commentIds.length} comments</p>
      <button type="button" aria-label={`Like ${post.title}`} onClick={() => likePost(id)}>
        Likes: {post.likes}
      </button>
    </article>
  );
}
