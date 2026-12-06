import { createMockServer } from './mock-server';

export const API_URL = 'https://api.team.test/';

// What the backend really sends: snake_case, an envelope, soft-deleted rows.
export interface MemberRow {
  id: number;
  full_name: string;
  role: 'admin' | 'editor' | 'viewer';
  is_active: boolean;
  deleted_at: string | null;
}

export interface MembersResponse {
  data: MemberRow[];
  meta: { total: number };
}

const initialRows = (): MemberRow[] => [
  { id: 1, full_name: '  Grace Hopper ', role: 'admin', is_active: true, deleted_at: null },
  { id: 2, full_name: 'Ada Lovelace', role: 'admin', is_active: true, deleted_at: null },
  { id: 3, full_name: 'Linus Torvalds', role: 'editor', is_active: true, deleted_at: null },
  { id: 4, full_name: 'Margaret Hamilton', role: 'editor', is_active: false, deleted_at: null },
  { id: 5, full_name: 'Ken Thompson', role: 'viewer', is_active: true, deleted_at: '2024-03-01T10:00:00Z' },
];

export function createTeamBackend() {
  const rows = initialRows();
  const server = createMockServer(API_URL, {
    'GET /members': () => ({ body: { data: rows.map((row) => ({ ...row })), meta: { total: rows.length } } }),
  });
  return {
    ...server,
    /** Rows the server will send next time. Tests change them to simulate edits by other users. */
    rows,
    rename(id: number, name: string): void {
      const row = rows.find((item) => item.id === id);
      if (row) row.full_name = name;
    },
    reset(): void {
      server.reset();
      rows.splice(0, rows.length, ...initialRows());
    },
  };
}

/** Dev preview only: answer API requests in the browser without a real backend. */
export function installDemoBackend(): void {
  const backend = createTeamBackend();
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    return url.startsWith(API_URL) ? backend.fetch(input, init) : realFetch(input, init);
  };
}
