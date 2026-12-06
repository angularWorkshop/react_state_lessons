# Redux Toolkit: Cancellation, condition and rejectWithValue

Completed solution for the EduTec course "State management in React".

## Goal

Build search-as-you-type on createAsyncThunk: cancel stale requests, skip duplicate ones and report typed errors.

## Requirements

- thunks pass `signal` to `fetch`; the page aborts the running search in the effect cleanup (new query, unmount)
- `condition` skips blank queries, a query that is already loading or loaded, and repository details that are loaded or loading
- the slice stores `meta.requestId` and ignores results of older requests; an aborted search is not an error
- HTTP 429 is rejected with `{ kind: 'rate-limit', retryAfter }`, other statuses with `{ kind: 'http', status }`, network errors become `{ kind: 'network', message }`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
