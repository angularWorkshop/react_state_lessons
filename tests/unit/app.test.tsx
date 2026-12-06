import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { createTasksBackend } from '../../src/server/tasks-backend';
import { tasksApi } from '../../src/services/tasks-api';

const server = createTasksBackend();

beforeEach(() => {
  server.reset();
  vi.stubGlobal('fetch', server.fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Let in-flight refetches finish, so a missing request is really missing. */
const settle = () => act(() => new Promise((done) => setTimeout(done, 100)));

const counts = () => ({
  list: server.count('GET /tasks'),
  one: server.count('GET /tasks/1'),
  two: server.count('GET /tasks/2'),
});

async function renderLoaded() {
  render(<App />);
  await screen.findByRole('checkbox', { name: 'Write the spec' });
  await within(screen.getByRole('article', { name: 'Task 1' })).findByRole('heading');
  await within(screen.getByRole('article', { name: 'Task 2' })).findByRole('heading');
  expect(counts()).toEqual({ list: 1, one: 1, two: 1 });
}

const panel = (id: number) => within(screen.getByRole('article', { name: `Task ${id}` }));

function rename(id: number, title: string) {
  fireEvent.change(screen.getByRole('textbox', { name: `Title of task ${id}` }), { target: { value: title } });
  fireEvent.click(screen.getByRole('button', { name: `Save task ${id}` }));
}

describe('Targeted invalidation', () => {
  it('toggling task 1 refetches the list and task 1 only', async () => {
    await renderLoaded();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Write the spec' }));

    expect(await panel(1).findByText('done')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'Write the spec' })).toBeChecked());
    await settle();
    expect(counts()).toEqual({ list: 2, one: 2, two: 1 });
  });

  it('renaming task 2 refetches the list and task 2 only', async () => {
    await renderLoaded();

    rename(2, '  Review the PR again ');

    expect(await panel(2).findByRole('heading', { name: 'Review the PR again' })).toBeInTheDocument();
    expect(await screen.findByRole('checkbox', { name: 'Review the PR again' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Title of task 2' })).toHaveValue('');
    await settle();
    expect(counts()).toEqual({ list: 2, one: 1, two: 2 });
    expect(server.log.find((request) => request.method === 'PATCH')?.body).toEqual({ title: 'Review the PR again' });
  });

  it('creating a task refetches only the list', async () => {
    await renderLoaded();

    fireEvent.change(screen.getByRole('textbox', { name: 'New task' }), { target: { value: 'Write release notes' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }));

    expect(await screen.findByRole('checkbox', { name: 'Write release notes' })).toBeInTheDocument();
    await settle();
    expect(counts()).toEqual({ list: 2, one: 1, two: 1 });
  });

  it('deleting task 2 refetches the list and turns its pinned panel into "Task not found"', async () => {
    await renderLoaded();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Review the PR' }));

    expect(await panel(2).findByText('Task not found')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('checkbox', { name: 'Review the PR' })).not.toBeInTheDocument());
    await settle();
    expect(counts()).toEqual({ list: 2, one: 1, two: 2 });
  });
});

describe('Edge cases', () => {
  it('a list that failed to load is retried after a task is created', async () => {
    server.once('GET /tasks', () => ({ status: 500 }));
    render(<App />);
    expect(await screen.findByText('Could not load tasks')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'New task' }), { target: { value: 'Retry me' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }));

    expect(await screen.findByRole('checkbox', { name: 'Retry me' })).toBeInTheDocument();
    expect(screen.queryByText('Could not load tasks')).not.toBeInTheDocument();
  });

  it('a failed rename shows "Could not save", keeps the draft and refetches nothing', async () => {
    await renderLoaded();
    server.once('PATCH /tasks/:id', () => ({ status: 500 }));

    rename(1, 'Will fail');

    expect(await panel(1).findByRole('alert')).toHaveTextContent('Could not save');
    expect(screen.getByRole('textbox', { name: 'Title of task 1' })).toHaveValue('Will fail');
    await settle();
    expect(counts()).toEqual({ list: 1, one: 1, two: 1 });
  });

  it('an empty title is not sent', async () => {
    await renderLoaded();

    rename(1, '   ');
    await settle();

    expect(server.count('PATCH /tasks/:id')).toBe(0);
  });
});

describe('Tags in the store', () => {
  async function loadedStore() {
    const store = makeStore();
    await store.dispatch(tasksApi.endpoints.getTasks.initiate());
    await store.dispatch(tasksApi.endpoints.getTask.initiate(1));
    await store.dispatch(tasksApi.endpoints.getTask.initiate(2));
    return store;
  }

  const describeEntries = (entries: Array<{ endpointName: string; originalArgs: unknown }>) =>
    entries.map((entry) => `${entry.endpointName}(${String(entry.originalArgs)})`).sort();

  it('a row tag points at the list and at that row only', async () => {
    const store = await loadedStore();

    const hit = tasksApi.util.selectInvalidatedBy(store.getState(), [{ type: 'Task', id: 1 }]);

    expect(describeEntries(hit)).toEqual(['getTask(1)', 'getTasks(undefined)']);
  });

  it('the LIST tag points at the list only', async () => {
    const store = await loadedStore();

    const hit = tasksApi.util.selectInvalidatedBy(store.getState(), [{ type: 'Task', id: 'LIST' }]);

    expect(describeEntries(hit)).toEqual(['getTasks(undefined)']);
  });
});

describe('Source checks', () => {
  it('uses typed tags with ids and a LIST tag', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/services/tasks-api.ts'), 'utf8');

    expect(source).toMatch(/tagTypes:\s*\[\s*['"]Task['"]\s*\]/);
    expect(source).toMatch(/id:\s*['"]LIST['"]/);
    expect(source).not.toMatch(/invalidatesTags:\s*\[\s*['"]Task['"]\s*\]/);
  });
});
