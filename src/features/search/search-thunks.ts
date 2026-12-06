import { createAppAsyncThunk } from '../../app/create-app-thunk';
import type { Repo, RepoDetails, SearchError } from './types';

// TODO: 429 → { kind: 'rate-limit', retryAfter: <Retry-After header as a number, 60 if missing> },
//       any other non-ok status → { kind: 'http', status }
function toSearchError(response: Response): SearchError {
  return { kind: 'http', status: response.status };
}

// TODO:
//   - pass the thunk's `signal` to fetch, so promise.abort() really cancels the request;
//   - reject non-ok responses with rejectWithValue(toSearchError(response));
//   - add `condition`: skip a blank query and a query that is already loading or loaded
//     (state.search.query === trimmed query and status 'loading' or 'succeeded').
export const searchRepos = createAppAsyncThunk('search/repos', async (query: string) => {
  const response = await fetch(`/api/repos?q=${encodeURIComponent(query.trim())}`);
  return (await response.json()) as Repo[];
});

// TODO: pass the signal, reject non-ok responses, and add `condition`:
//       do not start when the details are already loaded (id in state.details.entities)
//       or are being loaded (state.details.loadingIds).
export const fetchRepoDetails = createAppAsyncThunk('details/fetch', async (id: number) => {
  const response = await fetch(`/api/repos/${id}`);
  return (await response.json()) as RepoDetails;
});

