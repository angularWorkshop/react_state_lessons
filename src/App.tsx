import { useReducer, useState, type ReactElement } from 'react';

import { CommentForm } from './components/comment-form';
import { PostCard } from './components/post-card';
import { RenameForm } from './components/rename-form';
import { feedReducer } from './feed/feed-reducer';
import { firstPage, secondPage } from './feed/fixtures';
import { normalizeFeed } from './feed/normalize-feed';

export function App(): ReactElement {
  const [feed, dispatch] = useReducer(feedReducer, firstPage, normalizeFeed);
  const [loadedMore, setLoadedMore] = useState(false);

  const loadMore = () => {
    dispatch({ type: 'pageLoaded', posts: secondPage });
    setLoadedMore(true);
  };

  return (
    <main className="page">
      <h1>Normalized feed</h1>
      <RenameForm feed={feed} dispatch={dispatch} />
      <CommentForm feed={feed} dispatch={dispatch} />
      <p className="muted" data-testid="counts">
        {feed.posts.allIds.length} posts, {feed.users.allIds.length} users, {feed.comments.allIds.length} comments
      </p>
      {feed.posts.allIds.map((id) => (
        <PostCard key={id} feed={feed} postId={id} dispatch={dispatch} />
      ))}
      <button type="button" onClick={loadMore} disabled={loadedMore}>
        Load more
      </button>
    </main>
  );
}
