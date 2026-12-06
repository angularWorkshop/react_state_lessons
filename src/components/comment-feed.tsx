import type { ReactElement } from 'react';

import { useComments } from '../queries/comment-queries';

export function CommentFeed(): ReactElement {
  const {
    data,
    isPending,
    isError,
    refetch,
    hasNextPage,
    hasPreviousPage,
    fetchNextPage,
    fetchPreviousPage,
    isFetchingNextPage,
    isFetchingPreviousPage,
    isFetchNextPageError,
  } = useComments();

  if (isPending) return <p>Loading comments…</p>;

  if (isError && !data) {
    return (
      <div className="row">
        <p role="alert" className="error">
          Could not load comments
        </p>
        <button type="button" onClick={() => void refetch()}>
          Retry
        </button>
      </div>
    );
  }

  const comments = data.pages.flatMap((page) => page.items);

  if (comments.length === 0) return <p>No comments yet</p>;

  function loadMore() {
    if (!hasNextPage || isFetchingNextPage) return;
    // A second call while the page is loading reuses the running request
    // instead of cancelling it and starting over.
    void fetchNextPage({ cancelRefetch: false });
  }

  return (
    <section>
      {hasPreviousPage ? (
        <button
          type="button"
          disabled={isFetchingPreviousPage}
          onClick={() => void fetchPreviousPage({ cancelRefetch: false })}
        >
          {isFetchingPreviousPage ? 'Loading previous…' : 'Load previous'}
        </button>
      ) : null}

      <ul aria-label="Comments">
        {comments.map((comment) => (
          <li key={comment.id}>{comment.text}</li>
        ))}
      </ul>

      {isFetchNextPageError ? (
        <p role="alert" className="error">
          Could not load more
        </p>
      ) : null}

      {hasNextPage ? (
        <button type="button" disabled={isFetchingNextPage} onClick={loadMore}>
          {isFetchingNextPage ? 'Loading more…' : 'Load more'}
        </button>
      ) : (
        <p className="muted">No more comments</p>
      )}
    </section>
  );
}
