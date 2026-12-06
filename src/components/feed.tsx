import { useState, type ReactElement } from 'react';

import type { Tag } from '../server/feed-backend';
import { useGetFeedQuery } from '../services/feed-api';

const TAGS: Tag[] = ['all', 'react', 'redux'];

// TODO:
// - switching tags briefly shows the posts of the previous tag
// - "Load more" can be clicked again while the next page is loading and never disappears
// - opening a post always waits for the network: prefetch it when the title is hovered

export function Feed({ onOpen }: { onOpen: (id: number) => void }): ReactElement {
  const [tag, setTag] = useState<Tag>('all');
  const [page, setPage] = useState(1);
  const { data: feed } = useGetFeedQuery({ tag, page });

  return (
    <section>
      <div className="filters">
        {TAGS.map((item) => (
          <button key={item} type="button" aria-pressed={item === tag} onClick={() => setTag(item)}>
            {item}
          </button>
        ))}
      </div>
      {!feed ? <p>Loading posts…</p> : null}
      <ul aria-label="Posts">
        {feed?.items.map((post) => (
          <li key={post.id}>
            <button type="button" onClick={() => onOpen(post.id)}>
              {post.title}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setPage(page + 1)}>
        Load more
      </button>
    </section>
  );
}
