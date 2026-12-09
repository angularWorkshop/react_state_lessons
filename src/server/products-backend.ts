import type { Product } from '../api/products';

// The preview has no real backend: this file answers /api/products in the browser.
// Tests replace `fetch` with their own mock and never use it.

const PRODUCTS: Product[] = [
  { id: 1, title: 'Keyboard', price: 49 },
  { id: 2, title: 'Mechanical keyboard', price: 119 },
  { id: 3, title: 'Mouse', price: 19 },
  { id: 4, title: 'Monitor', price: 219 },
  { id: 5, title: 'USB C cable', price: 9 },
  { id: 6, title: 'USB C & HDMI hub', price: 39 },
  { id: 7, title: 'Webcam', price: 59 },
];

// A short query is slow on purpose: its answer can arrive after the answer to a newer, longer one.
const latency = (query: string) => (query.length <= 3 ? 3000 : 1000);

// Like the real fetch, rejects as soon as the signal is aborted.
function delay(ms: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    const abort = () => reject(new DOMException('The operation was aborted.', 'AbortError'));
    if (signal?.aborted) {
      abort();
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      abort();
    });
  });
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

export function installDemoBackend(): void {
  const realFetch = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), window.location.origin);
    if (url.pathname !== '/api/products') return realFetch(input, init);

    const query = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    await delay(latency(query), init?.signal);
    if (query === 'error') return json({ message: 'Internal server error' }, 500);
    return json(PRODUCTS.filter((product) => product.title.toLowerCase().includes(query)));
  };
}
