import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, render, screen, within } from '@testing-library/react';
import { Profiler, type ReactNode } from 'react';
import { Provider } from 'react-redux';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { MemberBadge } from '../../src/components/member-badge';
import { RoleList } from '../../src/components/role-list';
import { createTeamBackend } from '../../src/server/team-backend';
import { teamApi } from '../../src/services/team-api';

const server = createTeamBackend();

beforeEach(() => {
  server.reset();
  vi.stubGlobal('fetch', server.fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function loadMembers(store = makeStore()) {
  const result = await store.dispatch(teamApi.endpoints.getMembers.initiate());
  return { store, result };
}

/** Render with a store that already holds the list, wrapping every child in its own Profiler. */
async function renderCounted(children: Record<string, ReactNode>) {
  const { store } = await loadMembers();
  const counters: Record<string, number> = {};
  render(
    <Provider store={store}>
      {Object.entries(children).map(([id, node]) => (
        <Profiler
          key={id}
          id={id}
          onRender={() => {
            counters[id] = (counters[id] ?? 0) + 1;
          }}
        >
          {node}
        </Profiler>
      ))}
    </Provider>,
  );
  const refetch = () =>
    act(async () => {
      await store.dispatch(teamApi.endpoints.getMembers.initiate(undefined, { subscribe: false, forceRefetch: true }));
      // RTK batches store notifications for query results (autoBatchEnhancer): let them reach React.
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
  return { counters: () => ({ ...counters }), refetch };
}

describe('transformResponse', () => {
  it('unwraps the envelope, renames fields, trims names, drops deleted rows and sorts by name', async () => {
    const { result } = await loadMembers();

    expect(result.data).toEqual([
      { id: 2, name: 'Ada Lovelace', role: 'admin', active: true },
      { id: 1, name: 'Grace Hopper', role: 'admin', active: true },
      { id: 3, name: 'Linus Torvalds', role: 'editor', active: true },
      { id: 4, name: 'Margaret Hamilton', role: 'editor', active: false },
    ]);
  });

  it('turns an empty envelope into an empty list', async () => {
    server.use('GET /members', () => ({ body: { data: [], meta: { total: 0 } } }));
    render(<App />);

    expect(await screen.findByText('No members')).toBeInTheDocument();
  });
});

describe('transformErrorResponse', () => {
  it('takes the message from the error body', async () => {
    server.use('GET /members', () => ({ status: 500, body: { error: { code: 'DB', message: 'Database is down' } } }));

    const { result } = await loadMembers();

    expect(result.error).toEqual({ status: 500, message: 'Database is down' });
  });

  it('falls back to the status when the body has no message, and reports a dropped connection', async () => {
    server.once('GET /members', () => ({ status: 503 }));
    expect((await loadMembers()).result.error).toEqual({ status: 503, message: 'Request failed (503)' });

    server.once('GET /members', () => ({ networkError: true }));
    expect((await loadMembers()).result.error).toEqual({ status: 'network', message: 'Network error' });
  });

  it('the UI shows the normalized message', async () => {
    server.use('GET /members', () => ({ status: 500, body: { error: { message: 'Database is down' } } }));
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Database is down');
  });
});

describe('MemberBadge with selectFromResult', () => {
  it('shows one member or "Unknown member"', async () => {
    render(<App />);

    expect(await screen.findByText('Ada Lovelace · admin')).toBeInTheDocument();

    const { store } = await loadMembers();
    render(
      <Provider store={store}>
        <MemberBadge id={4} />
        <MemberBadge id={5} />
      </Provider>,
    );
    expect(screen.getByTestId('badge-4')).toHaveTextContent('Margaret Hamilton · editor (inactive)');
    expect(screen.getByTestId('badge-5')).toHaveTextContent('Unknown member');
  });

  it('does not re-render on a refetch or when another member changes', async () => {
    const { counters, refetch } = await renderCounted({ badge: <MemberBadge id={2} /> });
    const mounted = counters().badge;

    await refetch();
    server.rename(3, 'Linus T.');
    await refetch();

    expect(counters().badge).toBe(mounted);
  });

  it('re-renders when its own member changes', async () => {
    const { counters, refetch } = await renderCounted({ badge: <MemberBadge id={2} /> });
    const mounted = counters().badge!;

    server.rename(2, 'Augusta Ada King');
    await refetch();

    expect(counters().badge).toBe(mounted + 1);
    expect(screen.getByTestId('badge-2')).toHaveTextContent('Augusta Ada King · admin');
  });
});

describe('RoleList with a memoized selector', () => {
  it('shows the members of one role in name order and "No <role>s" for an empty role', async () => {
    render(<App />);

    const admins = await screen.findByRole('region', { name: 'admins' });
    expect(await within(admins).findAllByRole('listitem')).toHaveLength(2);
    expect(within(admins).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Ada Lovelace',
      'Grace Hopper',
    ]);
    expect(within(screen.getByRole('region', { name: 'viewers' })).getByText('No viewers')).toBeInTheDocument();
  });

  it('each list ignores refetches and edits outside its role', async () => {
    const { counters, refetch } = await renderCounted({
      admins: <RoleList role="admin" />,
      editors: <RoleList role="editor" />,
      viewers: <RoleList role="viewer" />,
    });
    const mounted = counters();

    await refetch();
    server.rename(3, 'Linus T.');
    await refetch();

    expect(counters().admins).toBe(mounted.admins);
    expect(counters().viewers).toBe(mounted.viewers);
    expect(counters().editors).toBe(mounted.editors! + 1);
    expect(screen.getByText('Linus T.')).toBeInTheDocument();
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('transforms in the API and selects in the components', () => {
    const api = read('src/services/team-api.ts');
    expect(api).toMatch(/transformResponse/);
    expect(api).toMatch(/transformErrorResponse/);
    for (const file of ['src/components/member-badge.tsx', 'src/components/role-list.tsx']) {
      expect(read(file)).toMatch(/selectFromResult/);
    }
    expect(read('src/components/role-list.tsx')).toMatch(/createSelector/);
  });
});
