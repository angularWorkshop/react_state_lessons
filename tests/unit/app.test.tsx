import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState, type ReactElement } from 'react';

import { profileApi, type Post, type User } from '../../src/api/profile';
import { ProfileScreen } from '../../src/components/profile-screen';
import { ErrorBoundary } from '../../src/components/query-error-boundary';

const USERS: User[] = [
  { id: 1, name: 'Anna' },
  { id: 2, name: 'Boris' },
  { id: 3, name: 'Broken' },
];

// A backend that answers only when the test says so.
function createBackend() {
  const pending: Array<{ key: string; resolve: (value: never) => void; reject: (error: Error) => void }> = [];
  const requests: string[] = [];

  const wait = <T,>(key: string) =>
    new Promise<T>((resolve, reject) => {
      requests.push(key);
      pending.push({ key, resolve: resolve as (value: never) => void, reject });
    });
  const take = (key: string) => {
    const index = pending.findIndex((item) => item.key === key);
    if (index < 0) throw new Error(`no pending request ${key}`);
    return pending.splice(index, 1)[0]!;
  };
  const postsOf = (id: number): Post[] => [
    { id: id * 10 + 1, title: `Post ${id}.1` },
    { id: id * 10 + 2, title: `Post ${id}.2` },
  ];

  return {
    requests,
    user: (id: number) => wait<User>(`user ${id}`),
    posts: (id: number) => wait<Post[]>(`posts ${id}`),
    answerUser: (id: number) => take(`user ${id}`).resolve({ ...USERS.find((user) => user.id === id)! } as never),
    answerPosts: (id: number) => take(`posts ${id}`).resolve(postsOf(id) as never),
    failUser: (id: number) => take(`user ${id}`).reject(new Error('Server error')),
  };
}

let queryClient: QueryClient;
let backend: ReturnType<typeof createBackend>;

beforeEach(() => {
  backend = createBackend();
  vi.spyOn(profileApi, 'user').mockImplementation((id) => backend.user(id));
  vi.spyOn(profileApi, 'posts').mockImplementation((id) => backend.posts(id));
  // React reports errors caught by error boundaries to console.error; keep the output clean.
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
});

afterEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
});

const flush = () => act(() => new Promise((done) => setTimeout(done, 10)));

// In React 19 a component that suspends inside a synchronous act() is not retried,
// so every render, click and answer goes through an async act.
async function step(action: () => void) {
  await act(async () => action());
  await flush();
}

async function renderScreen() {
  await step(() => {
    render(
      <QueryClientProvider client={queryClient}>
        <ProfileScreen />
      </QueryClientProvider>,
    );
  });
}

async function loadUser(id: number) {
  await step(() => backend.answerUser(id));
  await step(() => backend.answerPosts(id));
}

const pick = (name: string) => step(() => fireEvent.click(screen.getByRole('button', { name })));

describe('Suspense', () => {
  it('shows the fallback, then the profile with posts', async () => {
    await renderScreen();
    expect(screen.getByText('Loading profile…')).toBeInTheDocument();

    await loadUser(1);

    expect(screen.queryByText('Loading profile…')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Anna' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Posts' })).toHaveTextContent('Post 1.1Post 1.2');
  });

  it('requests the user and the posts in parallel, not as a waterfall', async () => {
    await renderScreen();

    expect(backend.requests).toEqual(['user 1', 'posts 1']);
  });

  it('keeps the current profile on screen while the next one loads', async () => {
    await renderScreen();
    await loadUser(1);

    await pick('Boris');

    expect(screen.getByText('Switching…')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Anna' })).toBeInTheDocument();
    expect(screen.queryByText('Loading profile…')).not.toBeInTheDocument();

    await loadUser(2);
    expect(screen.getByRole('heading', { name: 'Boris' })).toBeInTheDocument();
    expect(screen.queryByText('Switching…')).not.toBeInTheDocument();
  });

  it('shows a cached profile at once and without requests', async () => {
    await renderScreen();
    await loadUser(1);
    await pick('Boris');
    await loadUser(2);

    await pick('Anna');

    expect(screen.getByRole('heading', { name: 'Anna' })).toBeInTheDocument();
    expect(backend.requests).toEqual(['user 1', 'posts 1', 'user 2', 'posts 2']);
  });
});

describe('Errors', () => {
  it('shows the error with "Try again" instead of the profile', async () => {
    await renderScreen();
    await step(() => backend.failUser(1));
    // useSuspenseQueries waits for every query before it throws the error.
    await step(() => backend.answerPosts(1));

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong: Server error');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('"Try again" fetches the failed query again and shows the profile', async () => {
    await renderScreen();
    await step(() => backend.answerPosts(1));
    await step(() => backend.failUser(1));

    await pick('Try again');

    // Only the failed query is requested again; the posts come from the cache.
    expect(backend.requests).toEqual(['user 1', 'posts 1', 'user 1']);
    expect(screen.getByText('Loading profile…')).toBeInTheDocument();
    await step(() => backend.answerUser(1));
    expect(screen.getByRole('heading', { name: 'Anna' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('picking another user resets the boundary without "Try again"', async () => {
    await renderScreen();
    await loadUser(1);
    await pick('Broken');
    await step(() => backend.answerPosts(3));
    await step(() => backend.failUser(3));
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await pick('Anna');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Anna' })).toBeInTheDocument();
  });

  it('going back to a failed user shows the cached error, and "Try again" fetches it again', async () => {
    await renderScreen();
    await loadUser(1);
    await pick('Broken');
    await step(() => backend.answerPosts(3));
    await step(() => backend.failUser(3));
    await pick('Anna');

    await pick('Broken');
    // The error is cached like data: no new request until the user asks for it.
    expect(screen.getByRole('alert')).toHaveTextContent('Server error');
    expect(backend.requests.filter((key) => key === 'user 3')).toHaveLength(1);

    await pick('Try again');
    expect(backend.requests.filter((key) => key === 'user 3')).toHaveLength(2);
    await step(() => backend.answerUser(3));
    expect(screen.getByRole('heading', { name: 'Broken' })).toBeInTheDocument();
  });
});

describe('ErrorBoundary', () => {
  function Bomb({ explode }: { explode: boolean }): ReactElement {
    if (explode) throw new Error('Boom');
    return <p>Safe</p>;
  }

  function Harness({ onReset }: { onReset: () => void }): ReactElement {
    const [explode, setExplode] = useState(true);
    return (
      <ErrorBoundary
        onReset={() => {
          onReset();
          setExplode(false);
        }}
        fallback={({ error, reset }) => (
          <button type="button" onClick={reset}>
            {`Reset after ${error.message}`}
          </button>
        )}
      >
        <Bomb explode={explode} />
      </ErrorBoundary>
    );
  }

  it('catches a render error, passes it to the fallback and renders children again after reset', async () => {
    const onReset = vi.fn();
    await step(() => {
      render(<Harness onReset={onReset} />);
    });

    await pick('Reset after Boom');

    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Safe')).toBeInTheDocument();
  });

  it('resets by itself when resetKeys change', async () => {
    function Keys(): ReactElement {
      const [key, setKey] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setKey((value) => value + 1)}>
            Change key
          </button>
          <ErrorBoundary resetKeys={[key]} fallback={() => <p>Failed</p>}>
            <Bomb explode={key === 0} />
          </ErrorBoundary>
        </>
      );
    }
    await step(() => {
      render(<Keys />);
    });
    expect(screen.getByText('Failed')).toBeInTheDocument();

    await pick('Change key');

    expect(screen.getByText('Safe')).toBeInTheDocument();
  });
});

describe('Source checks', () => {
  it('uses QueryErrorResetBoundary and suspense queries', () => {
    const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

    expect(read('src/components/query-error-boundary.tsx')).toMatch(/QueryErrorResetBoundary/);
    expect(read('src/components/profile-view.tsx')).toMatch(/useSuspenseQuer(y|ies)/);
  });
});
