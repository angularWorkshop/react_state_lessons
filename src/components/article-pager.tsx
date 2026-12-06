import { useState, type ReactElement } from 'react';

import { useArticlesPage } from '../queries/article-queries';

export function ArticlePager(): ReactElement {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isPlaceholderData, refetch } = useArticlesPage(page);

  const totalPages = data?.totalPages ?? 0;
  const canGoNext = !!data && !isPlaceholderData && page < totalPages;

  return (
    <section>
      {isPending ? <p>Loading…</p> : null}
      {isPlaceholderData ? <p className="muted">Loading page {page}…</p> : null}
      {isError ? (
        <div className="row">
          <p role="alert" className="error">
            Could not load page {page}
          </p>
          <button type="button" onClick={() => void refetch()}>
            Retry
          </button>
        </div>
      ) : null}
      {data && data.items.length === 0 ? <p>No articles</p> : null}

      <ul aria-label="Articles" aria-busy={isPlaceholderData}>
        {data?.items.map((article) => (
          <li key={article.id}>{article.title}</li>
        ))}
      </ul>

      <div className="row">
        <button type="button" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>
          Previous
        </button>
        <span>
          Page {page} of {Math.max(totalPages, 1)}
        </span>
        <button type="button" disabled={!canGoNext} onClick={() => setPage((value) => value + 1)}>
          Next
        </button>
      </div>
    </section>
  );
}
