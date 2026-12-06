import { useState, type ReactElement } from 'react';

import { useArticlesPage } from '../queries/article-queries';

export function ArticlePager(): ReactElement {
  const [page, setPage] = useState(1);
  const { data, isPending } = useArticlesPage(page);

  const totalPages = data?.totalPages ?? 0;

  // TODO:
  //   - while the old page is shown as a placeholder: "Loading page N…", aria-busy on the list,
  //     "Next" disabled;
  //   - on error: role="alert" "Could not load page N" and a "Retry" button;
  //   - an empty list: "No articles".
  return (
    <section>
      {isPending ? <p>Loading…</p> : null}

      <ul aria-label="Articles">
        {data?.items.map((article) => (
          <li key={article.id}>{article.title}</li>
        ))}
      </ul>

      <div className="row">
        <button type="button" disabled={page === 1} onClick={() => setPage((value) => value - 1)}>
          Previous
        </button>
        <span>
          Page {page} of {Math.max(totalPages, 1)}
        </span>
        <button type="button" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>
          Next
        </button>
      </div>
    </section>
  );
}
