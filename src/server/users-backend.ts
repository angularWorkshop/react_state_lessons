import type { User } from '../features/users/users-thunks';

// The preview has no real backend: this file answers /api/users in the browser.
// Tests replace `fetch` with their own mock and never use it.

let users: User[] = [
  { id: 1, name: 'Anna' },
  { id: 2, name: 'Boris' },
  { id: 3, name: 'Clara' },
];
let nextId = 4;

// Nobody may delete this user: use it to see a failed deletion.
const PROTECTED_ID = 1;
const LATENCY_MS = 800;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

async function readName(request: Request): Promise<string> {
  try {
    const body = (await request.json()) as { name?: unknown };
    return typeof body.name === 'string' ? body.name : '';
  } catch {
    return '';
  }
}

async function respond(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);

  if (pathname === '/api/users' && request.method === 'GET') return json(users);

  if (pathname === '/api/users' && request.method === 'POST') {
    const name = await readName(request);
    if (!name.trim()) return json({ message: 'The server received an empty name' }, 400);
    if (name === 'error') return new Response('Oops', { status: 500, statusText: 'Internal Server Error' });
    if (users.some((user) => user.name === name)) return json({ message: 'Name is taken' }, 409);
    const user: User = { id: nextId, name };
    nextId += 1;
    users = [...users, user];
    return json(user, 201);
  }

  const id = Number(pathname.slice('/api/users/'.length));
  if (request.method === 'DELETE' && users.some((user) => user.id === id)) {
    if (id === PROTECTED_ID) return json({ message: 'The team lead cannot be deleted' }, 403);
    users = users.filter((user) => user.id !== id);
    return new Response(null, { status: 204 });
  }

  return json({ message: 'Not found' }, 404);
}

export function installDemoBackend(): void {
  const realFetch = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    const request = new Request(input, init);
    const { pathname } = new URL(request.url);
    if (pathname !== '/api/users' && !pathname.startsWith('/api/users/')) return realFetch(input, init);

    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
    return respond(request);
  };
}
