import { useEffect, useState, type ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { DetailsPanel } from '../details/details-panel';
import { repoSelected } from '../details/details-slice';
import { searchCleared } from './search-slice';
import { fetchRepoDetails, searchRepos } from './search-thunks';
import type { SearchFailure } from './types';

function describe(error: SearchFailure): string {
  if (error.kind === 'rate-limit') return `Rate limit exceeded, retry in ${error.retryAfter} s`;
  if (error.kind === 'http') return `Search failed (HTTP ${error.status})`;
  return `Network error: ${error.message}`;
}

export function SearchPage(): ReactElement {
  const dispatch = useAppDispatch();
  const [text, setText] = useState('');
  const { results, status, error } = useAppSelector((state) => state.search);

  useEffect(() => {
    if (!text.trim()) {
      dispatch(searchCleared());
      return;
    }
    // TODO: keep the promise returned by dispatch and abort it in the effect cleanup,
    //       so a new query or unmount cancels the request that is still running.
    void dispatch(searchRepos(text));
  }, [text, dispatch]);

  function showDetails(id: number): void {
    dispatch(repoSelected(id));
    void dispatch(fetchRepoDetails(id));
  }

  return (
    <section>
      <input aria-label="Search repositories" value={text} onChange={(event) => setText(event.target.value)} />
      {status === 'loading' && <p className="muted">Searching…</p>}
      {status === 'failed' && error && (
        <p role="alert" className="error">
          {describe(error)}
        </p>
      )}
      <ul aria-label="Results">
        {results.map((repo) => (
          <li key={repo.id} className="row">
            <span>
              {repo.name} ★ {repo.stars}
            </span>
            <button type="button" aria-label={`Details ${repo.name}`} onClick={() => showDetails(repo.id)}>
              Details
            </button>
          </li>
        ))}
      </ul>
      <DetailsPanel />
    </section>
  );
}
