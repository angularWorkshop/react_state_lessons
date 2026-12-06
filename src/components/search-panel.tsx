import { useState, type FormEvent, type ReactElement } from 'react';

import { useSearchStore } from '../store/search-store';

export function SearchPanel(): ReactElement {
  const [draft, setDraft] = useState('');
  const status = useSearchStore((state) => state.status);
  const results = useSearchStore((state) => state.results);
  const error = useSearchStore((state) => state.error);
  const search = useSearchStore((state) => state.search);
  const retry = useSearchStore((state) => state.retry);
  const cancel = useSearchStore((state) => state.cancel);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void search(draft);
  }

  return (
    <section>
      <form className="row" onSubmit={handleSubmit}>
        <input aria-label="Search products" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="submit">Search</button>
      </form>

      {status === 'loading' && (
        <div className="row">
          <p role="status">Loading…</p>
          <button type="button" onClick={cancel}>
            Cancel
          </button>
        </div>
      )}

      {status === 'error' && (
        <div className="row">
          <p role="alert" className="error">
            {error}
          </p>
          <button type="button" onClick={() => void retry()}>
            Retry
          </button>
        </div>
      )}

      {status === 'success' && results.length === 0 && <p className="muted">Nothing found</p>}

      {results.length > 0 && (
        <ul aria-label="Results">
          {results.map((product) => (
            <li key={product.id}>
              {product.title} — ${product.price}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
