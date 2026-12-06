// An in-memory backend behind `fetch`. The app installs it for the preview,
// tests create their own and stub the global `fetch` with it.
import type { Issue } from './issues';

const SEED: Issue[] = [
  { id: 1, title: 'Login fails on Safari', status: 'open' },
  { id: 2, title: 'Typo on pricing page', status: 'open' },
  { id: 3, title: 'Old crash report', status: 'closed' },
];

// The server has its own opinion about titles: trimmed, single spaces, capital first letter.
const normalizeTitle = (title: string) => {
  const clean = title.trim().replace(/\s+/g, ' ');
  return clean.charAt(0).toUpperCase() + clean.slice(1);
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export interface FakeServer {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  /** Every request as "METHOD /url", in order. */
  log: string[];
  /** Request bodies as "METHOD /url {json}". */
  bodies: string[];
  /** The next request with this method answers with this status. */
  fail: (method: string, status?: number) => void;
  /** The next request starting with "METHOD /url" waits until the returned function is called. */
  hold: (prefix: string) => () => void;
}

export function createFakeServer(seed: Issue[] = SEED, latency = 5): FakeServer {
  const issues = seed.map((issue) => ({ ...issue }));
  let nextId = Math.max(0, ...issues.map((issue) => issue.id)) + 1;
  const failures: Array<{ method: string; status: number }> = [];
  const holds: Array<{ prefix: string; gate: Promise<void> }> = [];
  const log: string[] = [];
  const bodies: string[] = [];

  async function handle(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const url = String(input);
    const method = (init?.method ?? 'GET').toUpperCase();
    const line = `${method} ${url}`;
    log.push(line);
    if (init?.body) bodies.push(`${line} ${String(init.body)}`);

    const holdIndex = holds.findIndex((item) => line.startsWith(item.prefix));
    if (holdIndex >= 0) {
      const [hold] = holds.splice(holdIndex, 1);
      await hold!.gate;
    }
    await new Promise((resolve) => setTimeout(resolve, latency));

    const failureIndex = failures.findIndex((item) => item.method === method);
    if (failureIndex >= 0) {
      const [failure] = failures.splice(failureIndex, 1);
      return json({ message: 'Server error' }, failure!.status);
    }

    const { pathname, searchParams } = new URL(url, 'http://localhost');
    const idMatch = /^\/api\/issues\/(\d+)$/.exec(pathname);

    if (method === 'GET' && pathname === '/api/issues') {
      return json(issues.filter((issue) => issue.status === searchParams.get('status')));
    }
    if (method === 'POST' && pathname === '/api/issues') {
      const { title } = JSON.parse(String(init?.body)) as { title: string };
      const issue: Issue = { id: nextId++, title: normalizeTitle(title), status: 'open' };
      issues.push(issue);
      return json(issue, 201);
    }
    if (idMatch) {
      const issue = issues.find((item) => item.id === Number(idMatch[1]));
      if (!issue) return json({ message: 'Not found' }, 404);
      if (method === 'GET') return json(issue);
      if (method === 'PATCH') {
        const patch = JSON.parse(String(init?.body)) as Partial<Issue>;
        if (patch.title !== undefined) issue.title = normalizeTitle(patch.title);
        if (patch.status !== undefined) issue.status = patch.status;
        return json(issue);
      }
    }
    return json({ message: 'Not found' }, 404);
  }

  return {
    fetch: handle,
    log,
    bodies,
    fail: (method, status = 500) => {
      failures.push({ method: method.toUpperCase(), status });
    },
    hold: (prefix) => {
      let release!: () => void;
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      holds.push({ prefix, gate });
      return release;
    },
  };
}
