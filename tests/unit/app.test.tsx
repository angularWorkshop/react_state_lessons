import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { fetchRepoDetails, searchRepos } from '../../src/features/search/search-thunks';
import type { Repo } from '../../src/features/search/types';

interface PendingCall {
  url: string;
  signal: AbortSignal | null | undefined;
  resolve: (response: Response) => void;
  reject: (error: unknown) => void;
}

const fetchMock = vi.fn<typeof fetch>();
let calls: PendingCall[] = [];

const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' }, ...init });

const REDUX: Repo[] = [{ id: 1, name: 'reduxjs/redux', stars: 61000 }];
const RTK: Repo[] = [{ id: 2, name: 'reduxjs/redux-toolkit', stars: 11000 }];

beforeEach(() => {
  calls = [];
  fetchMock.mockReset();
  // every request waits until the test resolves it
  fetchMock.mockImplementation(
    (input, init) =>
      new Promise<Response>((resolvePromise, rejectPromise) => {
        calls.push({ url: String(input), signal: init?.signal, resolve: resolvePromise, reject: rejectPromise });
      }),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('T17.2 — request and cancellation', () => {
  it('sends the trimmed, encoded query together with an AbortSignal', async () => {
    const store = makeStore();
    const promise = store.dispatch(searchRepos('  redux toolkit '));

    expect(calls[0]!.url).toBe('/api/repos?q=redux%20toolkit');
    expect(calls[0]!.signal).toBeInstanceOf(AbortSignal);

    calls[0]!.resolve(json(RTK));
    await promise;
    expect(store.getState().search).toMatchObject({ status: 'succeeded', query: 'redux toolkit', results: RTK, error: null });
  });

  it('promise.abort() aborts the fetch signal; a cancelled search is not an error and keeps old results', async () => {
    const store = makeStore({ search: { query: 'redux', results: REDUX, status: 'succeeded', error: null, requestId: null } });
    const promise = store.dispatch(searchRepos('toolkit'));

    promise.abort();
    const action = await promise;

    expect(calls[0]!.signal!.aborted).toBe(true);
    expect(searchRepos.rejected.match(action) && action.meta.aborted).toBe(true);
    expect(store.getState().search).toMatchObject({ status: 'idle', error: null, results: REDUX });
  });

  it('a slow older response does not overwrite the results of a newer search', async () => {
    const store = makeStore();
    const first = store.dispatch(searchRepos('redux'));
    const second = store.dispatch(searchRepos('toolkit'));

    calls[1]!.resolve(json(RTK));
    await second;
    calls[0]!.resolve(json(REDUX));
    await first;

    expect(store.getState().search).toMatchObject({ status: 'succeeded', query: 'toolkit', results: RTK });
  });

  it('an older request aborted after a newer one started does not reset the loading state', async () => {
    const store = makeStore();
    const first = store.dispatch(searchRepos('redux'));
    const second = store.dispatch(searchRepos('toolkit'));

    first.abort();
    await first;

    expect(store.getState().search.status).toBe('loading');
    calls[1]!.resolve(json(RTK));
    await second;
    expect(store.getState().search.results).toEqual(RTK);
  });
});

describe('T17.2 — condition', () => {
  it('a blank query dispatches nothing and sends no request', async () => {
    const store = makeStore();
    const before = store.getState();

    const action = await store.dispatch(searchRepos('   '));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(searchRepos.rejected.match(action) && action.meta.condition).toBe(true);
    expect(store.getState()).toBe(before);
  });

  it('the same query is not requested again while it is loading or already loaded, but is after a failure', async () => {
    const store = makeStore();
    const first = store.dispatch(searchRepos('redux'));
    void store.dispatch(searchRepos(' redux '));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    calls[0]!.resolve(json(REDUX));
    await first;
    await store.dispatch(searchRepos('redux'));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const other = store.dispatch(searchRepos('toolkit'));
    calls[1]!.resolve(json({}, { status: 500 }));
    await other;
    void store.dispatch(searchRepos('toolkit'));
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('fetchRepoDetails loads every repository only once', async () => {
    const store = makeStore();
    const first = store.dispatch(fetchRepoDetails(1));
    void store.dispatch(fetchRepoDetails(1));
    expect(store.getState().details.loadingIds).toEqual([1]);

    calls[0]!.resolve(json({ id: 1, description: 'Predictable state', openIssues: 40 }));
    await first;
    await store.dispatch(fetchRepoDetails(1));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(calls[0]!.url).toBe('/api/repos/1');
    expect(store.getState().details).toMatchObject({ loadingIds: [], entities: { 1: { openIssues: 40 } } });
  });
});

describe('T17.2 — typed errors', () => {
  it('429 is rejected with { kind: "rate-limit", retryAfter } from the Retry-After header', async () => {
    const store = makeStore();
    const promise = store.dispatch(searchRepos('redux'));
    calls[0]!.resolve(new Response(null, { status: 429, headers: { 'Retry-After': '30' } }));
    const action = await promise;

    expect(action.payload).toEqual({ kind: 'rate-limit', retryAfter: 30 });
    expect(store.getState().search).toMatchObject({ status: 'failed', error: { kind: 'rate-limit', retryAfter: 30 } });
  });

  it('other HTTP errors become { kind: "http", status }, network errors { kind: "network", message }', async () => {
    const store = makeStore();
    const failing = store.dispatch(searchRepos('redux'));
    calls[0]!.resolve(new Response('oops', { status: 502 }));
    await failing;
    expect(store.getState().search.error).toEqual({ kind: 'http', status: 502 });

    const offline = store.dispatch(searchRepos('toolkit'));
    calls[1]!.reject(new TypeError('Failed to fetch'));
    const action = await offline;
    expect(action.payload).toBeUndefined();
    expect(store.getState().search.error).toEqual({ kind: 'network', message: 'Failed to fetch' });
  });
});

describe('T17.2 — UI', () => {
  it('typing a new query aborts the previous request and shows only the last results', async () => {
    render(<App />);
    const input = screen.getByRole('textbox', { name: 'Search repositories' });

    fireEvent.change(input, { target: { value: 'red' } });
    fireEvent.change(input, { target: { value: 'redux' } });

    expect(calls).toHaveLength(2);
    expect(calls[0]!.signal!.aborted).toBe(true);
    expect(calls[1]!.signal!.aborted).toBe(false);
    expect(screen.getByText('Searching…')).toBeInTheDocument();

    await act(async () => {
      calls[1]!.resolve(json(REDUX));
    });
    expect(await screen.findByText(/reduxjs\/redux ★ 61000/)).toBeInTheDocument();
    expect(screen.queryByText('Searching…')).not.toBeInTheDocument();
  });

  it('unmounting the page aborts the request in flight', () => {
    const { unmount } = render(<App />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Search repositories' }), { target: { value: 'redux' } });

    unmount();

    expect(calls[0]!.signal!.aborted).toBe(true);
  });

  it('shows typed errors and loads details once per repository', async () => {
    render(<App />);
    const input = screen.getByRole('textbox', { name: 'Search repositories' });

    fireEvent.change(input, { target: { value: 'redux' } });
    await act(async () => {
      calls[0]!.resolve(new Response(null, { status: 429, headers: { 'Retry-After': '30' } }));
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('Rate limit exceeded, retry in 30 s');

    fireEvent.change(input, { target: { value: 'redux toolkit' } });
    await act(async () => {
      calls[1]!.resolve(json(RTK));
    });
    fireEvent.click(await screen.findByRole('button', { name: 'Details reduxjs/redux-toolkit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Details reduxjs/redux-toolkit' }));
    await act(async () => {
      calls[2]!.resolve(json({ id: 2, description: 'Batteries included', openIssues: 12 }));
    });

    await waitFor(() => expect(screen.getByRole('complementary', { name: 'Details' })).toHaveTextContent('Batteries included'));
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
