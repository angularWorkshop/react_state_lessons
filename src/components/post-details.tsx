import type { ReactElement } from 'react';

import { useGetPostQuery } from '../services/feed-api';

// TODO: with no selected post the component requests /posts/0. Skip the query instead.

export function PostDetails({ id }: { id: number | null }): ReactElement {
  const { data: post } = useGetPostQuery(id ?? 0);

  if (id === null) return <p className="muted">Select a post</p>;
  if (!post) return <p>Loading post…</p>;
  return (
    <article aria-label="Post">
      <h2>{post.title}</h2>
      <p>{post.body}</p>
    </article>
  );
}
