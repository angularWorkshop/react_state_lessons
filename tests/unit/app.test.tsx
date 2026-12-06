import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { addUser, deleteUser, fetchUsers, type User } from '../../src/features/users/users-thunks';

const fetchMock = vi.fn<typeof fetch>();

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function deferred<T>() {
  let resolvePromise!: (value: T) => void;
  const promise = new Promise<T>((resolvePending) => {
    resolvePromise = resolvePending;
  });
  return { promise, resolve: resolvePromise };
}

const ANNA: User = { id: 1, name: 'Anna' };
const BORIS: User = { id: 2, name: 'Boris' };

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function loadedStore(...users: User[]) {
  return makeStore({ users: { items: users, status: 'succeeded', error: null, deletingIds: [], deleteErrors: {} } });
}

describe('T17.1 — fetchUsers lifecycle', () => {
  it('pending sets status "loading" and clears the previous error', () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => {}));
    const store = makeStore({ users: { items: [], status: 'failed', error: 'old error', deletingIds: [], deleteErrors: {} } });

    void store.dispatch(fetchUsers());

    expect(store.getState().users).toMatchObject({ status: 'loading', error: null });
  });

  it('fulfilled stores the users', async () => {
    fetchMock.mockResolvedValue(json([ANNA, BORIS]));
    const store = makeStore();

    const action = await store.dispatch(fetchUsers());

    expect(fetchUsers.fulfilled.match(action)).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith('/api/users');
    expect(store.getState().users).toMatchObject({ status: 'succeeded', items: [ANNA, BORIS], error: null });
  });

  it('an HTTP error is rejected with a typed ApiError payload, the old users stay', async () => {
    fetchMock.mockResolvedValue(json({ message: 'Database is down' }, 500));
    const store = loadedStore(ANNA);

    const action = await store.dispatch(fetchUsers());

    expect(fetchUsers.rejected.match(action)).toBe(true);
    expect(action.payload).toEqual({ status: 500, message: 'Database is down' });
    expect(store.getState().users).toMatchObject({ status: 'failed', error: 'Database is down', items: [ANNA] });
  });

  it('an HTTP error without a JSON body uses the status text', async () => {
    fetchMock.mockResolvedValue(new Response('<html>oops</html>', { status: 503, statusText: 'Service Unavailable' }));
    const store = makeStore();

    const action = await store.dispatch(fetchUsers());

    expect(action.payload).toEqual({ status: 503, message: 'Service Unavailable' });
    expect(store.getState().users.error).toBe('Service Unavailable');
  });

  it('a network failure is rejected without payload and the error message comes from action.error', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const store = makeStore();

    const action = await store.dispatch(fetchUsers());

    expect(fetchUsers.rejected.match(action)).toBe(true);
    expect(action.payload).toBeUndefined();
    expect(store.getState().users).toMatchObject({ status: 'failed', error: 'Failed to fetch' });
  });
});

describe('T17.1 — mutations', () => {
  it('addUser posts the trimmed name as JSON and appends the created user', async () => {
    fetchMock.mockResolvedValue(json({ id: 3, name: 'Vera' }, 201));
    const store = loadedStore(ANNA);

    await store.dispatch(addUser('  Vera '));

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/users');
    expect(init).toMatchObject({ method: 'POST', body: JSON.stringify({ name: 'Vera' }) });
    expect(new Headers(init!.headers).get('Content-Type')).toBe('application/json');
    expect(store.getState().users.items).toEqual([ANNA, { id: 3, name: 'Vera' }]);
  });

  it('addUser with a blank name is rejected with a validation error and never calls fetch', async () => {
    const store = loadedStore(ANNA);

    const action = await store.dispatch(addUser('   '));

    expect(addUser.rejected.match(action)).toBe(true);
    expect(action.payload).toEqual({ status: 0, message: 'Name is required' });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(store.getState().users.items).toEqual([ANNA]);
  });

  it('deleteUser marks the id while the request is running and removes the user on success', async () => {
    const response = deferred<Response>();
    fetchMock.mockReturnValue(response.promise);
    const store = loadedStore(ANNA, BORIS);

    const pending = store.dispatch(deleteUser(2));
    expect(fetchMock).toHaveBeenCalledWith('/api/users/2', { method: 'DELETE' });
    expect(store.getState().users.deletingIds).toEqual([2]);

    response.resolve(new Response(null, { status: 204 }));
    await pending;

    expect(store.getState().users).toMatchObject({ items: [ANNA], deletingIds: [] });
  });

  it('a failed deleteUser keeps the user, stores the error for that id and clears it on the next attempt', async () => {
    fetchMock.mockResolvedValueOnce(json({ message: 'Forbidden' }, 403));
    const store = loadedStore(ANNA, BORIS);

    await store.dispatch(deleteUser(1));
    expect(store.getState().users).toMatchObject({ items: [ANNA, BORIS], deletingIds: [], deleteErrors: { 1: 'Forbidden' } });

    fetchMock.mockReturnValueOnce(new Promise<Response>(() => {}));
    void store.dispatch(deleteUser(1));
    expect(store.getState().users.deleteErrors).toEqual({});
  });
});

describe('T17.1 — UI', () => {
  it('shows loading, then an error with Retry, then the list', async () => {
    fetchMock.mockResolvedValueOnce(json({ message: 'Database is down' }, 500)).mockResolvedValueOnce(json([ANNA, BORIS]));
    render(<App />);

    expect(screen.getByText('Loading users…')).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load users: Database is down');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    const list = screen.getByRole('list', { name: 'Users' });
    await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(2));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('the form keeps the name and shows the error on failure, clears the field on success', async () => {
    fetchMock
      .mockResolvedValueOnce(json([ANNA]))
      .mockResolvedValueOnce(json({ message: 'Name is taken' }, 409))
      .mockResolvedValueOnce(json({ id: 9, name: 'Vera' }, 201));
    render(<App />);
    await screen.findByText('Anna');
    const input = screen.getByRole('textbox', { name: 'Name' });

    fireEvent.change(input, { target: { value: 'Vera' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add user' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Name is taken');
    expect(input).toHaveValue('Vera');

    fireEvent.click(screen.getByRole('button', { name: 'Add user' }));
    expect(await screen.findByText('Vera')).toBeInTheDocument();
    expect(input).toHaveValue('');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('disables Delete while the request runs and removes the row afterwards', async () => {
    const response = deferred<Response>();
    fetchMock.mockResolvedValueOnce(json([ANNA, BORIS])).mockReturnValueOnce(response.promise);
    render(<App />);
    await screen.findByText('Boris');

    fireEvent.click(screen.getByRole('button', { name: 'Delete Boris' }));
    expect(screen.getByRole('button', { name: 'Delete Boris' })).toBeDisabled();

    response.resolve(new Response(null, { status: 204 }));
    await waitFor(() => expect(screen.queryByText('Boris')).not.toBeInTheDocument());
  });
});

describe('T17.1 — source checks', () => {
  it('thunks reject with rejectWithValue and the form uses unwrap()', () => {
    const thunks = readFileSync(resolve(process.cwd(), 'src/features/users/users-thunks.ts'), 'utf8');
    const form = readFileSync(resolve(process.cwd(), 'src/features/users/add-user-form.tsx'), 'utf8');

    expect(thunks).toMatch(/rejectWithValue\(/);
    expect(form).toMatch(/\.unwrap\(\)/);
  });
});
