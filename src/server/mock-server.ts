// A tiny in-memory HTTP backend that speaks `fetch`.
//
// Tests install it with `vi.stubGlobal('fetch', server.fetch)`; the dev preview installs it on `window`.
// Routes are keyed as "METHOD /path/:param". Every reply goes through a small delay, so the UI
// really sees loading states. Tests can override a route (`use`, `once`) and hold a reply until
// they release it (`hold`) to play out races deterministically.

export interface MockRequest {
  method: string;
  path: string;
  query: URLSearchParams;
  params: Record<string, string>;
  headers: Headers;
  body: unknown;
}

export interface MockReply {
  status?: number;
  body?: unknown;
  /** Simulate a dropped connection: `fetch` rejects with a TypeError. */
  networkError?: boolean;
}

export type RouteHandler = (request: MockRequest) => MockReply | Promise<MockReply>;

interface Override {
  route: string;
  handler: RouteHandler;
  once: boolean;
}

interface Hold {
  route: string;
  gate: Promise<void>;
}

const json = (status: number, body: unknown): Response =>
  new Response(status === 204 || body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

function matchRoute(pattern: string, method: string, path: string): Record<string, string> | null {
  const [patternMethod, patternPath = ''] = pattern.split(' ');
  if (patternMethod !== method) return null;
  const expected = patternPath.split('/');
  const actual = path.split('/');
  if (expected.length !== actual.length) return null;
  const params: Record<string, string> = {};
  for (let index = 0; index < expected.length; index += 1) {
    const part = expected[index]!;
    if (part.startsWith(':')) params[part.slice(1)] = decodeURIComponent(actual[index]!);
    else if (part !== actual[index]) return null;
  }
  return params;
}

export function createMockServer(baseUrl: string, routes: Record<string, RouteHandler>, latencyMs = 10) {
  const origin = new URL(baseUrl);
  const prefix = origin.pathname.replace(/\/$/, '');
  const overrides: Override[] = [];
  const holds: Hold[] = [];
  const log: Array<MockRequest & { route: string }> = [];

  const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

  function findHandler(method: string, path: string) {
    const overrideIndex = overrides.findIndex((item) => matchRoute(item.route, method, path));
    if (overrideIndex !== -1) {
      const override = overrides[overrideIndex]!;
      if (override.once) overrides.splice(overrideIndex, 1);
      return { route: override.route, handler: override.handler };
    }
    const route = Object.keys(routes).find((key) => matchRoute(key, method, path));
    return route ? { route, handler: routes[route]! } : null;
  }

  async function handle(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const request = input instanceof Request ? input : new Request(input, init);
    const url = new URL(request.url);
    if (url.origin !== origin.origin) throw new TypeError(`Unexpected request to ${request.url}`);

    const method = request.method.toUpperCase();
    const path = url.pathname.slice(prefix.length) || '/';
    const text = await request.text();
    const found = findHandler(method, path);
    const entry = {
      method,
      path,
      query: url.searchParams,
      params: found ? (matchRoute(found.route, method, path) ?? {}) : {},
      headers: request.headers,
      body: text ? (JSON.parse(text) as unknown) : undefined,
      route: found?.route ?? `${method} ${path}`,
    };
    log.push(entry);

    const holdIndex = holds.findIndex((item) => matchRoute(item.route, method, path));
    if (holdIndex !== -1) {
      const [hold] = holds.splice(holdIndex, 1);
      await hold!.gate;
    } else {
      await wait(latencyMs);
    }

    if (!found) return json(404, { message: `No route for ${method} ${path}` });
    const reply = await found.handler(entry);
    if (reply.networkError) throw new TypeError('Failed to fetch');
    return json(reply.status ?? 200, reply.body);
  }

  return {
    fetch: (input: RequestInfo | URL, init?: RequestInit) => handle(input, init),

    /** Every request the server has seen, oldest first. */
    log,

    /**
     * How many requests matched. "GET /books/:id" counts the route, "GET /books/2" counts one path,
     * "GET /books?genre=fantasy" also compares the query string.
     */
    count(key: string): number {
      const [method, target = ''] = key.split(' ');
      const [path, search] = target.split('?');
      return log.filter((item) => {
        if (item.method !== method) return false;
        if (path!.includes(':')) return item.route === key;
        if (item.path !== path) return false;
        return search === undefined || item.query.toString() === new URLSearchParams(search).toString();
      }).length;
    },

    /** Replace a route until `reset()`. */
    use(route: string, handler: RouteHandler): void {
      overrides.unshift({ route, handler, once: false });
    },

    /** Replace a route for the next matching request only. */
    once(route: string, handler: RouteHandler): void {
      overrides.unshift({ route, handler, once: true });
    },

    /** The next matching request waits until `release()` is called. */
    hold(route: string): () => void {
      let release!: () => void;
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      holds.push({ route, gate });
      return release;
    },

    reset(): void {
      overrides.length = 0;
      holds.length = 0;
      log.length = 0;
    },
  };
}

export type MockServer = ReturnType<typeof createMockServer>;
