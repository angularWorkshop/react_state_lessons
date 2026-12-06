export interface Repo {
  id: number;
  name: string;
  stars: number;
}

export interface RepoDetails {
  id: number;
  description: string;
  openIssues: number;
}

// Errors the server is expected to produce: they come as action.payload via rejectWithValue.
export type SearchError = { kind: 'rate-limit'; retryAfter: number } | { kind: 'http'; status: number };

// What the UI shows: the expected errors plus "the request itself failed".
export type SearchFailure = SearchError | { kind: 'network'; message: string };
