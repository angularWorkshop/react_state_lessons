import { createMockServer, type MockRequest, type MockReply } from './mock-server';

export const API_URL = 'https://api.account.test/';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export const INITIAL_TOKENS: TokenPair = { accessToken: 'access-1', refreshToken: 'refresh-1' };

export function createAccountBackend() {
  let generation = 1;
  const validAccess = new Set<string>(['access-1']);
  // Refresh tokens rotate: each one works exactly once. Reusing one is treated as theft.
  const validRefresh = new Set<string>(['refresh-1']);

  const authorized = (request: MockRequest) => {
    const header = request.headers.get('authorization') ?? '';
    return validAccess.has(header.replace(/^Bearer /, ''));
  };
  const protectedRoute =
    (body: unknown) =>
    (request: MockRequest): MockReply =>
      authorized(request) ? { body } : { status: 401, body: { message: 'Token expired' } };

  const server = createMockServer(API_URL, {
    'GET /me': protectedRoute({ name: 'Ada' }),
    'GET /invoices': protectedRoute([{ id: 1 }, { id: 2 }]),
    'GET /notifications': protectedRoute({ unread: 5 }),
    'POST /auth/refresh': ({ body }) => {
      const { refreshToken } = (body ?? {}) as { refreshToken?: string };
      if (!refreshToken || !validRefresh.has(refreshToken)) return { status: 401, body: { message: 'Bad refresh token' } };
      validRefresh.delete(refreshToken);
      generation += 1;
      const pair = { accessToken: `access-${generation}`, refreshToken: `refresh-${generation}` };
      validAccess.add(pair.accessToken);
      validRefresh.add(pair.refreshToken);
      return { body: pair };
    },
  });

  return {
    ...server,
    /** Every access token issued so far stops working. */
    expireAccessTokens(): void {
      validAccess.clear();
    },
    revokeRefreshTokens(): void {
      validRefresh.clear();
    },
    /** Value of the Authorization header of every request to a route, in order. */
    authHeaders(route: string): Array<string | null> {
      const [method, path] = route.split(' ');
      return server.log
        .filter((request) => request.method === method && request.path === path)
        .map((request) => request.headers.get('authorization'));
    },
    reset(): void {
      server.reset();
      generation = 1;
      validAccess.clear();
      validAccess.add('access-1');
      validRefresh.clear();
      validRefresh.add('refresh-1');
    },
  };
}

/** Dev preview only: answer API requests in the browser; access tokens expire every 10 s. */
export function installDemoBackend(): void {
  const backend = createAccountBackend();
  setInterval(() => backend.expireAccessTokens(), 10_000);
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    return url.startsWith(API_URL) ? backend.fetch(input, init) : realFetch(input, init);
  };
}
