import { memo, useMemo, type ReactElement } from 'react';

import { makeSelectPostView } from '../selectors/feed-selectors';
import { likePost } from '../store/feed-store';
import { useFeedSelector } from '../store/use-feed-selector';

interface PostItemProps {
  id: string;
}

export const PostItem = memo(function PostItem({ id }: PostItemProps): ReactElement | null {
  // Own selector instance per item: its cache holds exactly this post.
  const selectPostView = useMemo(makeSelectPostView, []);
  const view = useFeedSelector((state) => selectPostView(state, id));

  if (!view) {
    return null;
  }

  return (
    <article aria-label={view.title} className="card">
      <h2>{view.title}</h2>
      <p className="muted">by {view.authorName}</p>
      <p className="muted">{view.commentCount} comments</p>
      <button type="button" aria-label={`Like ${view.title}`} onClick={() => likePost(id)}>
        Likes: {view.likes}
      </button>
    </article>
  );
});
