import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { atom, createStore } from 'jotai';

import { api, type User } from '../../src/api';
import { App } from '../../src/App';
import { userAtom, userBadgeAtom, userIdAtom, userLoadableAtom } from '../../src/atoms';
import { ErrorBoundary } from '../../src/components/error-boundary';
import { loadable } from '../../src/loadable';

const ADA: User = { id: 1, name: 'Ada Lovelace', email: 'ada@example.com' };
const GRACE: User = { id: 2, name: 'Grace Hopper', email: 'grace@example.com' };

type Call = {
  id: number;
  signal: AbortSignal;
  resolve: (user: User) => void;
  reject: (error: Error) => void;
};

let calls: Call[] = [];

beforeEach(() => {
  calls = [];
  vi.spyOn(api, 'getUser').mockImplementation(
    (id, signal) => new Promise<User>((resolve, reject) => calls.push({ id, signal, resolve, reject })),
  );
  // React reports errors caught by boundaries; keep the output readable.
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

const flush = () => act(async () => {});

// A component that suspends must be rendered inside an awaited act(), otherwise React 19 never retries it.
const renderApp = () =>
  act(async () => {
    render(<App />);
  });
const click = (name: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
const settle = (fn: () => void) =>
  act(async () => {
    fn();
  });

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('loadable()', () => {
  it('returns one cached atom per source atom and goes from loading to hasData', async () => {
    const source = deferred<number>();
    const asyncAtom = atom(() => source.promise);
    expect(loadable(asyncAtom)).toBe(loadable(asyncAtom));

    const store = createStore();
    store.sub(loadable(asyncAtom), () => {});
    expect(store.get(loadable(asyncAtom))).toEqual({ state: 'loading' });

    await settle(() => source.resolve(42));
    expect(store.get(loadable(asyncAtom))).toEqual({ state: 'hasData', data: 42 });
  });

  it('turns a rejection into hasError instead of throwing', async () => {
    const source = deferred<number>();
    const failingAtom = atom(() => source.promise);
    const store = createStore();
    store.sub(loadable(failingAtom), () => {});

    const error = new Error('boom');
    await settle(() => source.reject(error));
    expect(() => store.get(loadable(failingAtom))).not.toThrow();
    expect(store.get(loadable(failingAtom))).toEqual({ state: 'hasError', error });
  });
});

describe('Async atoms', () => {
  it('userAtom requests the selected user with an AbortSignal and aborts a stale request', async () => {
    const store = createStore();
    store.sub(userLoadableAtom, () => {});
    expect(calls.map((call) => call.id)).toEqual([1]);
    expect(calls[0]!.signal).toBeInstanceOf(AbortSignal);

    store.set(userIdAtom, 2);
    await flush();
    expect(calls.map((call) => call.id)).toEqual([1, 2]);
    expect(calls[0]!.signal.aborted).toBe(true);

    await settle(() => calls[1]!.resolve(GRACE));
    await settle(() => calls[0]!.resolve(ADA)); // late answer for the old id
    expect(store.get(userLoadableAtom)).toEqual({ state: 'hasData', data: GRACE });
    await expect(store.get(userAtom)).resolves.toEqual(GRACE);
  });

  it('userBadgeAtom never suspends and keeps the previous user while the next one loads', async () => {
    const store = createStore();
    store.sub(userBadgeAtom, () => {});
    expect(store.get(userBadgeAtom)).toBeNull();

    await settle(() => calls[0]!.resolve(ADA));
    expect(store.get(userBadgeAtom)).toEqual(ADA);

    store.set(userIdAtom, 2);
    await flush();
    expect(store.get(userBadgeAtom)).toEqual(ADA);

    await settle(() => calls[1]!.resolve(GRACE));
    expect(store.get(userBadgeAtom)).toEqual(GRACE);

    store.set(userIdAtom, 3);
    await settle(() => calls[2]!.reject(new Error('User 3 not found')));
    expect(store.get(userBadgeAtom)).toBeNull();
  });
});

describe('ErrorBoundary', () => {
  function Boom({ message }: { message: string }): never {
    throw new Error(message);
  }

  it('compares resetKeys by value: a new array with the same ids keeps the error', () => {
    const fallback = (error: unknown) => <p role="alert">{(error as Error).message}</p>;
    const { rerender } = render(
      <ErrorBoundary resetKeys={[3]} fallback={fallback}>
        <Boom message="first" />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('first');

    rerender(
      <ErrorBoundary resetKeys={[3]} fallback={fallback}>
        <p>recovered</p>
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('first');

    rerender(
      <ErrorBoundary resetKeys={[4]} fallback={fallback}>
        <p>recovered</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('recovered')).toBeInTheDocument();
  });
});

describe('UI', () => {
  it('shows the Suspense fallback and the loading status, then the user', async () => {
    await renderApp();
    expect(screen.getByText('Loading user…')).toBeInTheDocument();
    expect(screen.getByText('Status: loading')).toBeInTheDocument();
    expect(screen.getByTestId('badge')).toHaveTextContent('No user yet');

    await settle(() => calls[0]!.resolve(ADA));
    expect(screen.getByRole('heading', { name: 'Ada Lovelace' })).toBeInTheDocument();
    expect(screen.getByText('Status: ready')).toBeInTheDocument();
  });

  it('a late response for the previous user does not replace the current one', async () => {
    await renderApp();
    await click('User 2');

    await settle(() => calls[1]!.resolve(GRACE));
    await settle(() => calls[0]!.resolve(ADA));

    expect(screen.getByRole('heading', { name: 'Grace Hopper' })).toBeInTheDocument();
    expect(screen.queryByText('Ada Lovelace')).not.toBeInTheDocument();
    expect(calls[0]!.signal.aborted).toBe(true);
  });

  it('the badge keeps the previous user while the card shows the fallback', async () => {
    await renderApp();
    await settle(() => calls[0]!.resolve(ADA));

    await click('User 2');
    expect(screen.getByText('Loading user…')).toBeInTheDocument();
    expect(screen.getByTestId('badge')).toHaveTextContent('Viewing Ada Lovelace');
    expect(screen.getByRole('button', { name: 'User 2' })).toHaveAttribute('aria-pressed', 'true');

    await settle(() => calls[1]!.resolve(GRACE));
    expect(screen.getByTestId('badge')).toHaveTextContent('Viewing Grace Hopper');
  });

  it('an error goes to the boundary; the rest of the screen stays', async () => {
    await renderApp();
    await click('User 3');
    await settle(() => calls[1]!.reject(new Error('User 3 not found')));

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load user: User 3 not found');
    expect(screen.getByText('Status: error (User 3 not found)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'User 1' })).toBeInTheDocument();
  });

  it('Retry refetches the user; a second failure shows the error again', async () => {
    await renderApp();
    await click('User 3');
    await settle(() => calls[1]!.reject(new Error('User 3 not found')));

    await click('Retry');
    expect(calls.map((call) => call.id)).toEqual([1, 3, 3]);
    expect(screen.getByText('Loading user…')).toBeInTheDocument();

    await settle(() => calls[2]!.reject(new Error('Still not found')));
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load user: Still not found');

    await click('Retry');
    await settle(() => calls[3]!.resolve({ id: 3, name: 'Alan Turing', email: 'alan@example.com' }));
    expect(screen.getByRole('heading', { name: 'Alan Turing' })).toBeInTheDocument();
  });

  it('switching the user clears the error with exactly one new request', async () => {
    await renderApp();
    await click('User 3');
    await settle(() => calls[1]!.reject(new Error('User 3 not found')));

    await click('User 2');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(calls.map((call) => call.id)).toEqual([1, 3, 2]);

    await settle(() => calls[2]!.resolve(GRACE));
    expect(screen.getByRole('heading', { name: 'Grace Hopper' })).toBeInTheDocument();
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses a class error boundary, the abort signal and unwrap', () => {
    const boundary = read('src/components/error-boundary.tsx');
    expect(boundary).toMatch(/class\s+ErrorBoundary\s+extends\s+Component/);
    expect(boundary).toMatch(/static\s+getDerivedStateFromError/);

    const atoms = read('src/atoms.ts');
    expect(atoms).toMatch(/signal/);
    expect(atoms).toMatch(/unwrap\(/);
    expect(read('src/loadable.ts')).toMatch(/unwrap\(/);
    expect(read('src/App.tsx')).toMatch(/<Suspense/);
  });
});
