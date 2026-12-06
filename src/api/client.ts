// TODO: this is plain TypeScript, not a component: hooks do not work here.
// Import useAppStore and read the current state at call time.

export function authHeaders(): Record<string, string> {
  // TODO: { Authorization: `Bearer <token>` } when signed in, {} otherwise
  return {};
}

export function handleUnauthorized(_status: number): void {
  // TODO: on 401 (and only on 401) sign the user out
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  // TODO: add authHeaders() on top of init.headers;
  // on a 401 response call handleUnauthorized and throw new Error('Unauthorized')
  return fetch(path, init);
}
