import { createAppAsyncThunk } from '../../app/create-app-thunk';
import type { Repo, RepoDetails, SearchError } from './types';

function toSearchError(response: Response): SearchError {
  if (response.status === 429) {
    return { kind: 'rate-limit', retryAfter: Number(response.headers.get('Retry-After') ?? 60) };
  }
  return { kind: 'http', status: response.status };
}

export const searchRepos = createAppAsyncThunk(
  'search/repos',
  async (query: string, { signal, rejectWithValue }) => {
    // signal is aborted by promise.abort(): fetch stops the request and the thunk is rejected with meta.aborted
    const response = await fetch(`/api/repos?q=${encodeURIComponent(query.trim())}`, { signal });
    if (!response.ok) return rejectWithValue(toSearchError(response));
    return (await response.json()) as Repo[];
  },
  {
    // false = do not start at all: no pending, no request, no rejected
    condition: (query, { getState }) => {
      const trimmed = query.trim();
      if (!trimmed) return false;
      const { search } = getState();
      if (search.query === trimmed && (search.status === 'loading' || search.status === 'succeeded')) return false;
      return true;
    },
  },
);

export const fetchRepoDetails = createAppAsyncThunk(
  'details/fetch',
  async (id: number, { signal, rejectWithValue }) => {
    const response = await fetch(`/api/repos/${id}`, { signal });
    if (!response.ok) return rejectWithValue(toSearchError(response));
    return (await response.json()) as RepoDetails;
  },
  {
    condition: (id, { getState }) => {
      const { details } = getState();
      return !(id in details.entities) && !details.loadingIds.includes(id);
    },
  },
);
