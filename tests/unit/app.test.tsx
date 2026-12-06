import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Profiler, type ReactElement } from 'react';

import { teamApi, teamKeys, type Member, type User } from '../../src/api/team';
import { ActiveCount } from '../../src/components/active-count';
import { MemberList } from '../../src/components/team-panel';
import { TeamPage } from '../../src/components/team-page';
import { selectActiveCount, selectSortedNames } from '../../src/queries/team-queries';

const USERS: User[] = [
  { id: 1, name: 'Anna', teamId: 10 },
  { id: 2, name: 'Boris', teamId: 20 },
  { id: 3, name: 'Gleb', teamId: 10 },
  { id: 4, name: 'Vera', teamId: null },
];

// A backend that answers only when the test says so.
function createBackend() {
  const members: Record<number, Member[]> = {
    10: [
      { id: 11, name: 'Zoya', active: true },
      { id: 12, name: 'Anna', active: true },
      { id: 13, name: 'Gleb', active: false },
    ],
    20: [
      { id: 21, name: 'Boris', active: true },
      { id: 22, name: 'Mark', active: false },
    ],
  };
  type Pending = { kind: 'user' | 'members'; id: number; resolve: (value: never) => void; reject: (error: Error) => void };
  const pending: Pending[] = [];
  const requests: string[] = [];

  const take = (kind: Pending['kind'], id: number) => {
    const index = pending.findIndex((item) => item.kind === kind && item.id === id);
    if (index < 0) throw new Error(`no pending ${kind} request for ${id}`);
    return pending.splice(index, 1)[0]!;
  };
  const wait = <T,>(kind: Pending['kind'], id: number) =>
    new Promise<T>((resolve, reject) => {
      requests.push(`${kind} ${id}`);
      pending.push({ kind, id, resolve: resolve as (value: never) => void, reject });
    });

  return {
    requests,
    members,
    fetchUser: (id: number) => wait<User>('user', id),
    fetchMembers: (teamId: number) => wait<Member[]>('members', teamId),
    answerUser: (id: number) => take('user', id).resolve({ ...USERS.find((user) => user.id === id)! } as never),
    failUser: (id: number) => take('user', id).reject(new Error('Server error')),
    answerMembers: (teamId: number) =>
      take('members', teamId).resolve(members[teamId]!.map((member) => ({ ...member })) as never),
  };
}

let queryClient: QueryClient;
let backend: ReturnType<typeof createBackend>;

beforeEach(() => {
  backend = createBackend();
  vi.spyOn(teamApi, 'fetchUser').mockImplementation((id) => backend.fetchUser(id));
  vi.spyOn(teamApi, 'fetchMembers').mockImplementation((teamId) => backend.fetchMembers(teamId));
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
});

afterEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
});

const flush = () => act(() => new Promise((done) => setTimeout(done, 10)));

async function step(action: () => void) {
  await act(async () => action());
  await flush();
}

function renderPage() {
  render(
    <QueryClientProvider client={queryClient}>
      <TeamPage />
    </QueryClientProvider>,
  );
}

const pick = (name: string) => step(() => fireEvent.click(screen.getByRole('button', { name })));
const names = () => within(screen.getByRole('list', { name: 'Members' })).getAllByRole('listitem').map((li) => li.textContent);

async function openAnna() {
  renderPage();
  await pick('Anna');
  await step(() => backend.answerUser(1));
  await step(() => backend.answerMembers(10));
}

describe('Selectors', () => {
  it('derive sorted names and the number of active members', () => {
    const members = backend.members[10]!;

    expect(selectSortedNames(members)).toEqual(['Anna', 'Gleb', 'Zoya']);
    expect(selectActiveCount(members)).toBe(2);
    expect(selectSortedNames([])).toEqual([]);
  });
});

describe('Dependent queries', () => {
  it('requests nothing and shows no spinner until a user is picked', async () => {
    renderPage();
    await flush();

    expect(screen.getByText('Pick a user')).toBeInTheDocument();
    expect(screen.queryByText(/Loading/)).not.toBeInTheDocument();
    expect(backend.requests).toEqual([]);
  });

  it('requests the members only after the user (and its team) is known', async () => {
    renderPage();
    await pick('Anna');

    expect(screen.getByText('Loading user…')).toBeInTheDocument();
    expect(backend.requests).toEqual(['user 1']);

    await step(() => backend.answerUser(1));
    expect(backend.requests).toEqual(['user 1', 'members 10']);
    expect(screen.getByText('Loading members…')).toBeInTheDocument();

    await step(() => backend.answerMembers(10));
    expect(screen.getByRole('heading', { name: 'Team 10' })).toBeInTheDocument();
    expect(names()).toEqual(['Anna', 'Gleb', 'Zoya']);
    expect(screen.getByText('Active: 2')).toBeInTheDocument();
  });

  it('shows "No team" for a user without a team and never asks for members', async () => {
    renderPage();
    await pick('Vera');
    await step(() => backend.answerUser(4));

    expect(screen.getByText('No team')).toBeInTheDocument();
    expect(screen.queryByText(/Loading/)).not.toBeInTheDocument();
    expect(backend.requests).toEqual(['user 4']);
  });

  it('does not ask for members when the user request fails', async () => {
    renderPage();
    await pick('Anna');
    await step(() => backend.failUser(1));

    expect(screen.getByText('Could not load user')).toBeInTheDocument();
    expect(backend.requests).toEqual(['user 1']);
  });

  it('shares the members cache between users of one team and keeps each user cached', async () => {
    await openAnna();

    await pick('Gleb');
    await step(() => backend.answerUser(3));
    expect(names()).toEqual(['Anna', 'Gleb', 'Zoya']);

    await pick('Boris');
    await step(() => backend.answerUser(2));
    await step(() => backend.answerMembers(20));
    expect(names()).toEqual(['Boris', 'Mark']);

    await pick('Anna');
    expect(names()).toEqual(['Anna', 'Gleb', 'Zoya']);
    expect(backend.requests).toEqual(['user 1', 'members 10', 'user 3', 'user 2', 'members 20']);
  });
});

describe('select and re-renders', () => {
  async function renderCounted(ui: ReactElement) {
    const onRender = vi.fn();
    render(
      <QueryClientProvider client={queryClient}>
        <Profiler id="counted" onRender={onRender}>
          {ui}
        </Profiler>
      </QueryClientProvider>,
    );
    await flush();
    await step(() => backend.answerMembers(10));
    return () => onRender.mock.calls.length;
  }

  async function refetchMembers(change: (members: Member[]) => void) {
    change(backend.members[10]!);
    await step(() => void queryClient.invalidateQueries({ queryKey: teamKeys.members(10) }));
    await step(() => backend.answerMembers(10));
  }

  it('ActiveCount does not re-render when the list changes but the number stays', async () => {
    const renders = await renderCounted(<ActiveCount teamId={10} />);
    expect(screen.getByText('Active: 2')).toBeInTheDocument();
    const before = renders();

    await refetchMembers((members) => {
      members[0]!.name = 'Zoya Ivanova';
    });

    expect(renders()).toBe(before);
  });

  it('ActiveCount re-renders when the number changes', async () => {
    await renderCounted(<ActiveCount teamId={10} />);

    await refetchMembers((members) => {
      members[2]!.active = true;
    });

    expect(screen.getByText('Active: 3')).toBeInTheDocument();
  });

  it('MemberList does not re-render when a refetch returns the same names', async () => {
    const renders = await renderCounted(<MemberList teamId={10} />);
    expect(names()).toEqual(['Anna', 'Gleb', 'Zoya']);
    const before = renders();

    await refetchMembers((members) => {
      members[1]!.active = false;
    });

    expect(renders()).toBe(before);
  });
});

describe('Source checks', () => {
  it('disables dependent queries and derives data with select', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/queries/team-queries.ts'), 'utf8');

    expect(source).toMatch(/skipToken|enabled:/);
    expect(source).toMatch(/select/);
    for (const file of ['active-count', 'team-panel']) {
      const component = readFileSync(resolve(process.cwd(), `src/components/${file}.tsx`), 'utf8');
      expect(component).not.toMatch(/\.filter\(|\.sort\(/);
    }
  });
});
