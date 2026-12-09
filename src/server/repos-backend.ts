import type { Repo, RepoDetails } from '../features/search/types';

// The preview has no real backend: this file answers /api/repos in the browser.
// Tests replace `fetch` with their own mock and never use it.

const REPOS: Array<Repo & RepoDetails> = [
  { id: 1, name: 'reduxjs/redux', stars: 61000, description: 'A predictable global state container', openIssues: 42 },
  { id: 2, name: 'reduxjs/redux-toolkit', stars: 11000, description: 'The recommended way to write Redux', openIssues: 251 },
  { id: 3, name: 'reduxjs/react-redux', stars: 23000, description: 'React bindings for Redux', openIssues: 31 },
  { id: 4, name: 'pmndrs/zustand', stars: 52000, description: 'A small state manager for React', openIssues: 7 },
  { id: 5, name: 'pmndrs/jotai', stars: 20000, description: 'Atoms for React', openIssues: 12 },
  { id: 6, name: 'TanStack/query', stars: 46000, description: 'Server state for the web', openIssues: 118 },
  { id: 7, name: 'statelyai/xstate', stars: 28000, description: 'State machines and actors', openIssues: 95 },
];

// A short query is slow on purpose: its answer can arrive after the answer to a newer, longer one.
const latency = (query: string | null) => (query !== null && query.length <= 3 ? 3000 : 1000);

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

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
}

function search(query: string): Response {
  if (query === 'limit') return json({ message: 'Too many requests' }, 429, { 'Retry-After': '30' });
  if (query === 'error') return json({ message: 'Internal server error' }, 500);
  if (query === 'offline') throw new TypeError('Failed to fetch');
  const found = REPOS.filter((repo) => repo.name.toLowerCase().includes(query));
  return json(found.map(({ id, name, stars }): Repo => ({ id, name, stars })));
}

function findDetails(id: number): Response {
  const repo = REPOS.find((item) => item.id === id);
  if (!repo) return json({ message: 'Not found' }, 404);
  const details: RepoDetails = { id, description: repo.description, openIssues: repo.openIssues };
  return json(details);
}

export function installDemoBackend(): void {
  const realFetch = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), window.location.origin);
    const isSearch = url.pathname === '/api/repos';
    if (!isSearch && !url.pathname.startsWith('/api/repos/')) return realFetch(input, init);

    const query = isSearch ? (url.searchParams.get('q') ?? '').trim().toLowerCase() : null;
    await delay(latency(query), init?.signal);
    return query === null ? findDetails(Number(url.pathname.split('/').pop())) : search(query);
  };
}
