import { skipToken } from '@reduxjs/toolkit/query/react';
import type { ReactElement } from 'react';

import { useGetPostQuery } from '../services/feed-api';

export function PostDetails({ id }: { id: number | null }): ReactElement {
  // skipToken: no request and no cache entry until there is an id.
  const { currentData: post } = useGetPostQuery(id ?? skipToken);

  if (id === null) return <p className="muted">Select a post</p>;
  if (!post) return <p>Loading post…</p>;
  return (
    <article aria-label="Post">
      <h2>{post.title}</h2>
      <p>{post.body}</p>
    </article>
  );
}
