import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, render, screen, waitFor } from '@testing-library/react';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { authSlice, loggedOut, signedIn, tokenRefreshed } from '../../src/features/auth/auth-slice';
import { createAccountBackend, INITIAL_TOKENS } from '../../src/server/account-backend';
import { accountApi } from '../../src/services/account-api';

const server = createAccountBackend();
const REFRESH = 'POST /auth/refresh';

beforeEach(() => {
  server.reset();
  vi.stubGlobal('fetch', server.fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const settle = () => act(() => new Promise((done) => setTimeout(done, 80)));

function renderDashboard() {
  const store = makeStore(INITIAL_TOKENS);
  render(<App store={store} />);
  return store;
}

async function expectDashboardLoaded() {
  expect(await screen.findByText('Signed in as Ada')).toBeInTheDocument();
  expect(await screen.findByText('Invoices: 2')).toBeInTheDocument();
  expect(await screen.findByText('Notifications: 5')).toBeInTheDocument();
}

describe('Auth slice', () => {
  it('keeps the old refresh token when the server does not send a new one, and clears everything on logout', () => {
    const reducer = authSlice.reducer;
    let state = reducer(undefined, signedIn(INITIAL_TOKENS));

    state = reducer(state, tokenRefreshed({ accessToken: 'access-9' }));
    expect(state).toEqual({ accessToken: 'access-9', refreshToken: 'refresh-1' });

    state = reducer(state, tokenRefreshed({ accessToken: 'access-10', refreshToken: 'refresh-10' }));
    expect(state).toEqual({ accessToken: 'access-10', refreshToken: 'refresh-10' });

    expect(reducer(state, loggedOut())).toEqual({ accessToken: null, refreshToken: null });
  });
});

describe('Authorization header', () => {
  it('sends the access token as a Bearer header and does not refresh a valid token', async () => {
    renderDashboard();

    await expectDashboardLoaded();
    expect(server.authHeaders('GET /me')).toEqual(['Bearer access-1']);
    expect(server.count(REFRESH)).toBe(0);
  });

  it('without tokens sends no header, does not call refresh and stays signed out', async () => {
    const store = makeStore();

    const result = await store.dispatch(accountApi.endpoints.getMe.initiate());

    expect(result.error).toMatchObject({ status: 401 });
    expect(server.authHeaders('GET /me')).toEqual([null]);
    expect(server.count(REFRESH)).toBe(0);
  });
});

describe('Refresh and retry', () => {
  it('three parallel 401s make exactly one refresh, then every request is retried with the new token', async () => {
    server.expireAccessTokens();
    const store = renderDashboard();

    await expectDashboardLoaded();
    expect(server.count(REFRESH)).toBe(1);
    expect(server.log.find((request) => request.method === 'POST')?.body).toEqual({ refreshToken: 'refresh-1' });
    for (const route of ['GET /me', 'GET /invoices', 'GET /notifications']) {
      expect(server.authHeaders(route)).toEqual(['Bearer access-1', 'Bearer access-2']);
    }
    expect(store.getState().auth).toEqual({ accessToken: 'access-2', refreshToken: 'refresh-2' });
  });

  it('a failed refresh logs out once, whatever the number of failed requests', async () => {
    server.expireAccessTokens();
    server.revokeRefreshTokens();
    const store = renderDashboard();

    expect(await screen.findByText('Signed out')).toBeInTheDocument();
    await settle();
    expect(server.count(REFRESH)).toBe(1);
    expect(store.getState().auth).toEqual({ accessToken: null, refreshToken: null });
  });

  it('a retry that is rejected again is reported, not refreshed in a loop', async () => {
    server.expireAccessTokens();
    server.use('GET /invoices', () => ({ status: 401 }));
    const store = renderDashboard();

    expect(await screen.findByText('Could not load invoices')).toBeInTheDocument();
    expect(await screen.findByText('Signed in as Ada')).toBeInTheDocument();
    await settle();
    expect(server.count(REFRESH)).toBe(1);
    expect(server.count('GET /invoices')).toBe(2);
    expect(store.getState().auth.accessToken).toBe('access-2');
  });

  it('other errors pass through without a refresh', async () => {
    server.use('GET /notifications', () => ({ status: 500 }));
    renderDashboard();

    expect(await screen.findByText('Could not load notifications')).toBeInTheDocument();
    expect(server.count(REFRESH)).toBe(0);
    expect(server.count('GET /notifications')).toBe(1);
  });
});

describe('Races', () => {
  it('a request started during a refresh waits for it and goes out with the new token', async () => {
    server.expireAccessTokens();
    const store = makeStore(INITIAL_TOKENS);
    const release = server.hold(REFRESH);

    const me = store.dispatch(accountApi.endpoints.getMe.initiate());
    await waitFor(() => expect(server.count(REFRESH)).toBe(1));
    const invoices = store.dispatch(accountApi.endpoints.getInvoices.initiate());
    await settle();
    expect(server.count('GET /invoices')).toBe(0);

    release();
    expect((await invoices).data).toHaveLength(2);
    expect((await me).data).toEqual({ name: 'Ada' });
    expect(server.authHeaders('GET /invoices')).toEqual(['Bearer access-2']);
    expect(server.count(REFRESH)).toBe(1);
  });

  it('a 401 that arrives after the refresh is retried with the new token without a second refresh', async () => {
    server.expireAccessTokens();
    const store = makeStore(INITIAL_TOKENS);
    const releaseInvoices = server.hold('GET /invoices');

    const invoices = store.dispatch(accountApi.endpoints.getInvoices.initiate());
    const me = await store.dispatch(accountApi.endpoints.getMe.initiate());
    expect(me.data).toEqual({ name: 'Ada' });
    expect(server.count(REFRESH)).toBe(1);

    releaseInvoices();
    expect((await invoices).data).toHaveLength(2);
    expect(server.count(REFRESH)).toBe(1);
    expect(server.authHeaders('GET /invoices')).toEqual(['Bearer access-1', 'Bearer access-2']);
  });
});

describe('Source checks', () => {
  it('wraps fetchBaseQuery and sets the header in prepareHeaders', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/app/base-query.ts'), 'utf8');

    expect(source).toMatch(/fetchBaseQuery\(/);
    expect(source).toMatch(/prepareHeaders\s*[:(]/);
    expect(source).toMatch(/['"`]\/?auth\/refresh['"`]/);
  });
});
