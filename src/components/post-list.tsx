import { useMemo, type ReactElement } from 'react';

import { makeSelectPostsByAuthor, selectPostIds } from '../selectors/feed-selectors';
import { sameItems, useFeedSelector } from '../store/use-feed-selector';
import { PostItem } from './post-item';

interface PostListProps {
  authorId: string;
}

export function PostList({ authorId }: PostListProps): ReactElement {
  const selectPostsByAuthor = useMemo(makeSelectPostsByAuthor, []);
  const ids = useFeedSelector(
    (state) => (authorId ? selectPostsByAuthor(state, authorId) : selectPostIds(state)),
    sameItems,
  );

  if (ids.length === 0) {
    return <p className="muted">No posts yet</p>;
  }

  return (
    <section aria-label="Posts">
      {ids.map((id) => (
        <PostItem key={id} id={id} />
      ))}
    </section>
  );
}
