import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { todoKeys, todosApi, type Todo } from '../../src/api/todos';
import { TodoList } from '../../src/components/todo-list';

// A backend driven by hand: every request waits until the test answers it.
interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (error: Error) => void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createBackend(initial: Todo[]) {
  const server = initial.map((todo) => ({ ...todo }));
  const lists: Array<Deferred<Todo[]>> = [];
  const toggles: Array<{ id: number; done: boolean; request: Deferred<Todo> }> = [];

  const takeToggle = (id: number) => {
    const index = toggles.findIndex((item) => item.id === id);
    if (index < 0) throw new Error(`no pending toggle for ${id}`);
    return toggles.splice(index, 1)[0]!;
  };

  return {
    listRequests: () => lists.length,
    toggleRequests: [] as Array<[number, boolean]>,
    list(): Promise<Todo[]> {
      const request = deferred<Todo[]>();
      lists.push(request);
      return request.promise;
    },
    setDone(id: number, done: boolean): Promise<Todo> {
      const request = deferred<Todo>();
      toggles.push({ id, done, request });
      this.toggleRequests.push([id, done]);
      return request.promise;
    },
    /** Answers list request number `index` (0-based) with the given todos, or with the current server state. */
    answerList: (index: number, todos: Todo[] = server) => lists[index]!.resolve(todos.map((todo) => ({ ...todo }))),
    commit(id: number) {
      const { done, request } = takeToggle(id);
      const todo = server.find((item) => item.id === id)!;
      todo.done = done;
      request.resolve({ ...todo });
    },
    fail: (id: number) => takeToggle(id).request.reject(new Error('Server error')),
    server,
  };
}

const TODOS: Todo[] = [
  { id: 1, title: 'Buy milk', done: false },
  { id: 2, title: 'Call the bank', done: false },
  { id: 3, title: 'Book tickets', done: true },
];

let queryClient: QueryClient;
let backend: ReturnType<typeof createBackend>;

beforeEach(() => {
  backend = createBackend(TODOS);
  vi.spyOn(todosApi, 'list').mockImplementation(() => backend.list());
  vi.spyOn(todosApi, 'setDone').mockImplementation((id, done) => backend.setDone(id, done));
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  });
});

afterEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
});

// Lets promises, cache notifications and React updates run.
const flush = () => act(() => new Promise((done) => setTimeout(done, 10)));

async function step(action: () => void) {
  await act(async () => action());
  await flush();
}

async function renderList() {
  render(
    <QueryClientProvider client={queryClient}>
      <TodoList />
    </QueryClientProvider>,
  );
  await step(() => backend.answerList(0));
  await screen.findByRole('checkbox', { name: 'Buy milk' });
}

const checkbox = (name: string) => screen.getByRole('checkbox', { name });
const click = (name: string) => step(() => fireEvent.click(checkbox(name)));

describe('Optimistic toggle', () => {
  it('checks the item at once, before the server answers', async () => {
    await renderList();

    await click('Buy milk');

    expect(checkbox('Buy milk')).toBeChecked();
    expect(backend.toggleRequests).toEqual([[1, true]]);
  });

  it('does not mutate the cached list', async () => {
    await renderList();
    const before = queryClient.getQueryData<Todo[]>(todoKeys.list())!;

    await click('Buy milk');

    expect(before[0]!.done).toBe(false);
    expect(queryClient.getQueryData<Todo[]>(todoKeys.list())).not.toBe(before);
  });

  it('marks only the pending item busy and shows how many changes are being saved', async () => {
    await renderList();

    await click('Buy milk');
    await click('Call the bank');

    expect(checkbox('Buy milk')).toBeDisabled();
    expect(checkbox('Book tickets')).toBeEnabled();
    expect(checkbox('Buy milk').closest('li')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Saving: 2')).toBeInTheDocument();

    await step(() => backend.commit(1));
    expect(screen.getByText('Saving: 1')).toBeInTheDocument();
    expect(checkbox('Buy milk')).toBeEnabled();
  });

  it('rolls back and shows an error when the server fails', async () => {
    await renderList();

    await click('Buy milk');
    await step(() => backend.fail(1));

    expect(checkbox('Buy milk')).not.toBeChecked();
    const item = checkbox('Buy milk').closest('li')!;
    expect(within(item).getByRole('alert')).toHaveTextContent('Could not update "Buy milk"');
  });

  it('a successful retry clears the error', async () => {
    await renderList();
    await click('Buy milk');
    await step(() => backend.fail(1));
    await step(() => backend.answerList(1));

    await click('Buy milk');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await step(() => backend.commit(1));

    expect(checkbox('Buy milk')).toBeChecked();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('refetches the list once after the change settles and shows the server state', async () => {
    await renderList();

    await click('Buy milk');
    expect(backend.listRequests()).toBe(1);
    await step(() => backend.commit(1));
    expect(backend.listRequests()).toBe(2);

    // Meanwhile somebody else finished "Call the bank" on the server.
    backend.server[1]!.done = true;
    await step(() => backend.answerList(1));

    expect(checkbox('Buy milk')).toBeChecked();
    expect(checkbox('Call the bank')).toBeChecked();
  });
});

describe('Races', () => {
  it('cancels a refetch in flight, so its old answer does not undo the optimistic change', async () => {
    await renderList();
    await step(() => void queryClient.invalidateQueries({ queryKey: todoKeys.list() }));
    expect(backend.listRequests()).toBe(2);

    await click('Buy milk');
    // The refetch started before the click answers with the old server state.
    await step(() => backend.answerList(1, TODOS));

    expect(checkbox('Buy milk')).toBeChecked();
  });

  it('a failing mutation does not erase the optimistic change of another one', async () => {
    await renderList();

    await click('Buy milk');
    await click('Call the bank');
    await step(() => backend.fail(1));

    expect(checkbox('Buy milk')).not.toBeChecked();
    expect(checkbox('Call the bank')).toBeChecked();
  });

  it('waits for the last running mutation before refetching the list', async () => {
    await renderList();

    await click('Buy milk');
    await click('Call the bank');
    await step(() => backend.commit(1));

    // A refetch now would return "Call the bank" unchecked and make it flicker.
    expect(backend.listRequests()).toBe(1);
    expect(checkbox('Call the bank')).toBeChecked();

    await step(() => backend.commit(2));
    expect(backend.listRequests()).toBe(2);
  });
});

describe('Source checks', () => {
  it('uses a mutation key, cancels queries in onMutate and invalidates in onSettled', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/hooks/use-toggle-todo.ts'), 'utf8');

    expect(source).toMatch(/mutationKey:\s*todoMutationKeys\.toggle/);
    expect(source).toMatch(/onMutate[\s\S]*cancelQueries/);
    expect(source).toMatch(/onSettled[\s\S]*invalidateQueries/);
  });
});
