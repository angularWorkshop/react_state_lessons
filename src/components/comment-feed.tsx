import type { ReactElement } from 'react';

import { useComments } from '../queries/comment-queries';

// TODO:
//   - show every loaded page, not only the first one;
//   - "Load more" loads the next page: "Loading more…" and disabled while loading,
//     two quick clicks must not send two requests (or cancel and restart the first one);
//   - no next page: no button, "No more comments"; an empty feed: "No comments yet";
//   - a failed next page keeps the comments and shows role="alert" "Could not load more";
//   - a failed first page: role="alert" "Could not load comments" and "Retry";
//   - when older pages were dropped: "Load previous" ("Loading previous…" while loading).
export function CommentFeed(): ReactElement {
  const { data, isPending, isError, fetchNextPage } = useComments();

  if (isPending) return <p>Loading comments…</p>;
  if (isError) return <p className="error">Error</p>;

  const comments = data.pages[0]?.items ?? [];

  return (
    <section>
      <ul aria-label="Comments">
        {comments.map((comment) => (
          <li key={comment.id}>{comment.text}</li>
        ))}
      </ul>
      <button type="button" onClick={() => void fetchNextPage()}>
        Load more
      </button>
    </section>
  );
}
