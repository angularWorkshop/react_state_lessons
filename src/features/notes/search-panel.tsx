import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { queryChanged, searchCancelled, selectQuery, selectSearch } from './notes-slice';

export function SearchPanel(): ReactElement {
  const dispatch = useAppDispatch();
  const query = useAppSelector(selectQuery);
  const search = useAppSelector(selectSearch);

  let statusText = '';
  if (search.status === 'loading') statusText = 'Searching…';
  if (search.status === 'succeeded') statusText = `${search.results.length} found`;
  if (search.status === 'failed') statusText = `Search failed: ${search.error}`;

  return (
    <section aria-label="Search">
      <div className="row">
        <input
          aria-label="Search notes"
          value={query}
          onChange={(event) => dispatch(queryChanged(event.target.value))}
          onKeyDown={(event) => {
            if (event.key === 'Escape') dispatch(searchCancelled());
          }}
        />
        <button type="button" onClick={() => dispatch(searchCancelled())}>
          Cancel search
        </button>
      </div>
      <p role="status" className="muted">
        {statusText}
      </p>
      <ul aria-label="Search results">
        {search.results.map((note) => (
          <li key={note.id}>{note.title}</li>
        ))}
      </ul>
    </section>
  );
}
