// The preview has no real backend: this file answers /api/orders in the browser.
// Tests replace `fetch` with their own mock and never use it.

const ORDERS = [
  { id: 101, total: 49 },
  { id: 102, total: 238 },
  { id: 103, total: 19 },
];

// The session of this user is never valid: use it to see how the app handles a 401.
const EXPIRED_TOKEN = 'token-guest';
const LATENCY_MS = 500;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

export function installDemoBackend(): void {
  const realFetch = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    const request = new Request(input, init);
    if (new URL(request.url).pathname !== '/api/orders') return realFetch(input, init);

    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
    const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
    if (!token || token === EXPIRED_TOKEN) return json({ message: 'Unauthorized' }, 401);
    return json(ORDERS);
  };
}
