import { act, fireEvent, render, screen } from '@testing-library/react';

import { App } from '../../src/App';
import { useSearchStore } from '../../src/store/search-store';

interface PendingCall {
  url: string;
  signal: AbortSignal | undefined;
  respond: (body: unknown, status?: number) => void;
  fail: (error: unknown) => void;
}

// fetch that answers only when the test says so. With `respectAbort` it rejects with AbortError
// as soon as the signal is aborted, like the real one.
function controllableFetch({ respectAbort = true } = {}) {
  const calls: PendingCall[] = [];
  const fetchMock = vi.fn(
    (url: string, init?: RequestInit) =>
      new Promise<Response>((resolve, reject) => {
        const signal = init?.signal ?? undefined;
        calls.push({
          url,
          signal,
          respond: (body, status = 200) => resolve(new Response(JSON.stringify(body), { status })),
          fail: reject,
        });
        if (respectAbort && signal) {
          signal.addEventListener('abort', () => reject(new DOMException('The operation was aborted.', 'AbortError')));
        }
      }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return { fetchMock, calls };
}

const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

const store = () => useSearchStore.getState();
const keyboard = { id: 1, title: 'Keyboard', price: 49 };
const mouse = { id: 2, title: 'Mouse', price: 19 };

beforeEach(() => {
  act(() => {
    store().cancel();
    useSearchStore.setState(useSearchStore.getInitialState(), true);
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Happy path and HTTP', () => {
  it('goes loading → success and stores the results', async () => {
    const { calls } = controllableFetch();

    act(() => void store().search('  keyboard '));
    expect(store()).toMatchObject({ query: 'keyboard', status: 'loading', error: null });

    calls[0]!.respond([keyboard]);
    await settle();

    expect(store()).toMatchObject({ status: 'success', results: [keyboard], error: null });
  });

  it('encodes the query so it stays one URL parameter', async () => {
    const { fetchMock } = controllableFetch();

    act(() => void store().search('usb c & hdmi'));

    expect(fetchMock.mock.calls[0]![0]).toBe('/api/products?q=usb%20c%20%26%20hdmi');
  });

  it('treats an HTTP error status as an error', async () => {
    const { calls } = controllableFetch();

    act(() => void store().search('keyboard'));
    calls[0]!.respond({ message: 'boom' }, 500);
    await settle();

    expect(store()).toMatchObject({ status: 'error', error: 'Request failed: 500', results: [] });
  });

  it('shows a network error and clears it when the next search starts', async () => {
    const { calls } = controllableFetch();

    act(() => void store().search('keyboard'));
    calls[0]!.fail(new TypeError('Failed to fetch'));
    await settle();
    expect(store()).toMatchObject({ status: 'error', error: 'Failed to fetch' });

    act(() => void store().search('mouse'));
    expect(store()).toMatchObject({ status: 'loading', error: null });
  });

  it('an empty query does not hit the network and resets the results', async () => {
    const { fetchMock, calls } = controllableFetch();
    act(() => void store().search('keyboard'));
    calls[0]!.respond([keyboard]);
    await settle();

    act(() => void store().search('   '));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(store()).toMatchObject({ query: '', results: [], status: 'idle', error: null });
  });
});

describe('Cancellation and races', () => {
  it('passes an AbortSignal to fetch', () => {
    const { calls } = controllableFetch();

    act(() => void store().search('keyboard'));

    expect(calls[0]!.signal).toBeInstanceOf(AbortSignal);
  });

  it('a new search aborts the previous request', async () => {
    const { calls } = controllableFetch();

    act(() => void store().search('key'));
    act(() => void store().search('keyboard'));
    await settle();

    expect(calls[0]!.signal?.aborted).toBe(true);
    expect(calls[1]!.signal?.aborted).toBe(false);
    expect(store().status).toBe('loading');
  });

  it('a slow answer to an old query never overwrites the newer one', async () => {
    // This server ignores aborts: both answers arrive, the old one last.
    const { calls } = controllableFetch({ respectAbort: false });

    act(() => void store().search('mouse'));
    act(() => void store().search('keyboard'));
    calls[1]!.respond([keyboard]);
    await settle();
    calls[0]!.respond([mouse]);
    await settle();

    expect(store()).toMatchObject({ query: 'keyboard', status: 'success', results: [keyboard] });
  });

  it('cancel aborts the request without turning it into an error', async () => {
    const { calls } = controllableFetch();

    act(() => void store().search('keyboard'));
    act(() => store().cancel());
    await settle();

    expect(calls[0]!.signal?.aborted).toBe(true);
    expect(store()).toMatchObject({ status: 'idle', error: null });
  });

  it('clearing the query while a request is in flight cancels it', async () => {
    const { calls } = controllableFetch({ respectAbort: false });

    act(() => void store().search('keyboard'));
    act(() => void store().search(''));
    calls[0]!.respond([keyboard]);
    await settle();

    expect(store()).toMatchObject({ status: 'idle', results: [] });
  });
});

describe('UI', () => {
  it('searches, fails, retries and succeeds', async () => {
    const { calls } = controllableFetch();
    render(<App />);

    fireEvent.change(screen.getByRole('textbox', { name: 'Search products' }), { target: { value: 'key' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');

    calls[0]!.respond(null, 503);
    await settle();
    expect(screen.getByRole('alert')).toHaveTextContent('Request failed: 503');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(calls[1]!.url).toBe('/api/products?q=key');
    calls[1]!.respond([keyboard, mouse]);
    await settle();

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Keyboard — $49', 'Mouse — $19']);
  });

  it('the Cancel button stops loading without an error message', async () => {
    controllableFetch();
    render(<App />);

    fireEvent.change(screen.getByRole('textbox', { name: 'Search products' }), { target: { value: 'mouse' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await settle();

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
