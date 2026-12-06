import { useState, type ReactElement } from 'react';

import type { Tag } from '../server/feed-backend';
import { useGetFeedQuery, usePrefetch } from '../services/feed-api';

const TAGS: Tag[] = ['all', 'react', 'redux'];

export function Feed({ onOpen }: { onOpen: (id: number) => void }): ReactElement {
  const [tag, setTag] = useState<Tag>('all');
  const [page, setPage] = useState(1);
  // currentData: never show the posts of the previous tag under the new one.
  const { currentData: feed, isFetching } = useGetFeedQuery({ tag, page });
  // Hovering a title starts loading the post, so the click usually finds it in the cache.
  const prefetchPost = usePrefetch('getPost', { ifOlderThan: 60 });

  function selectTag(next: Tag): void {
    setTag(next);
    setPage(1);
  }

  return (
    <section>
      <div className="filters">
        {TAGS.map((item) => (
          <button key={item} type="button" aria-pressed={item === tag} onClick={() => selectTag(item)}>
            {item}
          </button>
        ))}
      </div>
      {!feed ? <p>Loading posts…</p> : null}
      <ul aria-label="Posts">
        {feed?.items.map((post) => (
          <li key={post.id}>
            <button type="button" onMouseEnter={() => prefetchPost(post.id)} onClick={() => onOpen(post.id)}>
              {post.title}
            </button>
          </li>
        ))}
      </ul>
      {feed?.hasMore ? (
        <button type="button" disabled={isFetching} onClick={() => setPage(feed.page + 1)}>
          Load more
        </button>
      ) : null}
    </section>
  );
}
