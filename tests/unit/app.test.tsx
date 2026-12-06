import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { createShoppingBackend } from '../../src/server/shopping-backend';
import { shoppingApi } from '../../src/services/shopping-api';

const server = createShoppingBackend();
const PATCH = 'PATCH /lists/:listId/items/:id';
const DELETE = 'DELETE /lists/:listId/items/:id';

beforeEach(() => {
  server.reset();
  vi.stubGlobal('fetch', server.fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const settle = () => act(() => new Promise((done) => setTimeout(done, 80)));
const home = () => within(screen.getByRole('region', { name: 'home list' }));
const office = () => within(screen.getByRole('region', { name: 'office list' }));
const names = () => home().getAllByRole('checkbox').map((box) => box.parentElement?.textContent);

async function renderLoaded() {
  render(<App />);
  await home().findByRole('checkbox', { name: 'Milk' });
  await office().findByRole('checkbox', { name: 'Paper' });
}

describe('Optimistic toggle', () => {
  it('checks the item before the server answers and sends the new value', async () => {
    await renderLoaded();
    const release = server.hold(PATCH);

    fireEvent.click(home().getByRole('checkbox', { name: 'Milk' }));

    expect(home().getByRole('checkbox', { name: 'Milk' })).toBeChecked();
    await waitFor(() => expect(server.count(PATCH)).toBe(1));
    expect(server.log.find((request) => request.method === 'PATCH')).toMatchObject({
      path: '/lists/home/items/1',
      body: { checked: true },
    });
    release();
  });

  it('keeps the change after success without refetching the list', async () => {
    await renderLoaded();

    fireEvent.click(home().getByRole('checkbox', { name: 'Coffee' }));
    await waitFor(() => expect(server.count(PATCH)).toBe(1));
    await settle();

    expect(home().getByRole('checkbox', { name: 'Coffee' })).not.toBeChecked();
    expect(server.count('GET /lists/home/items')).toBe(1);
  });

  it('rolls back and reports the item when the server fails', async () => {
    await renderLoaded();
    server.once(PATCH, () => ({ status: 500 }));

    fireEvent.click(home().getByRole('checkbox', { name: 'Milk' }));
    expect(home().getByRole('checkbox', { name: 'Milk' })).toBeChecked();

    expect(await home().findByRole('alert')).toHaveTextContent('Could not update Milk');
    expect(home().getByRole('checkbox', { name: 'Milk' })).not.toBeChecked();
  });

  it('undoing one failed toggle keeps another optimistic change made meanwhile', async () => {
    await renderLoaded();
    server.once(PATCH, () => ({ status: 500 }));
    const releaseMilk = server.hold(PATCH);

    fireEvent.click(home().getByRole('checkbox', { name: 'Milk' }));
    fireEvent.click(home().getByRole('checkbox', { name: 'Bread' }));
    await waitFor(() => expect(server.count(PATCH)).toBe(2));
    await settle();
    releaseMilk();

    expect(await home().findByRole('alert')).toHaveTextContent('Could not update Milk');
    expect(home().getByRole('checkbox', { name: 'Milk' })).not.toBeChecked();
    expect(home().getByRole('checkbox', { name: 'Bread' })).toBeChecked();
  });

  it('patches only the list from the mutation argument', async () => {
    await renderLoaded();
    const release = server.hold(PATCH);

    fireEvent.click(office().getByRole('checkbox', { name: 'Paper' }));

    expect(office().getByRole('checkbox', { name: 'Paper' })).toBeChecked();
    expect(home().getByRole('checkbox', { name: 'Milk' })).not.toBeChecked();
    release();
  });
});

describe('Optimistic delete', () => {
  it('removes the item at once and does not refetch after success', async () => {
    await renderLoaded();
    const release = server.hold(DELETE);

    fireEvent.click(home().getByRole('button', { name: 'Delete Bread' }));

    expect(home().queryByRole('checkbox', { name: 'Bread' })).not.toBeInTheDocument();
    release();
    await waitFor(() => expect(server.count(DELETE)).toBe(1));
    await settle();
    expect(names()).toEqual(['Milk', 'Coffee']);
    expect(server.count('GET /lists/home/items')).toBe(1);
  });

  it('puts the item back at its old position when the delete fails', async () => {
    await renderLoaded();
    server.once(DELETE, () => ({ status: 503 }));

    fireEvent.click(home().getByRole('button', { name: 'Delete Bread' }));
    expect(names()).toEqual(['Milk', 'Coffee']);

    expect(await home().findByRole('alert')).toHaveTextContent('Could not delete Bread');
    expect(names()).toEqual(['Milk', 'Bread', 'Coffee']);
  });
});

describe('The cache in the store', () => {
  it('after a failure the cached list equals the server data again', async () => {
    const store = makeStore();
    const subscription = store.dispatch(shoppingApi.endpoints.getItems.initiate('home'));
    const { data: before } = await subscription;
    server.once(PATCH, () => ({ networkError: true }));

    const result = await store.dispatch(shoppingApi.endpoints.toggleItem.initiate({ listId: 'home', id: 2, checked: true }));

    expect(result.error).toBeDefined();
    expect(shoppingApi.endpoints.getItems.select('home')(store.getState()).data).toEqual(before);
    subscription.unsubscribe();
  });

  it('a mutation for a list that is not cached does nothing to the cache', async () => {
    const store = makeStore();

    await store.dispatch(shoppingApi.endpoints.toggleItem.initiate({ listId: 'office', id: 1, checked: true }));

    expect(shoppingApi.endpoints.getItems.select('office')(store.getState()).status).toBe('uninitialized');
    expect(server.count(PATCH)).toBe(1);
  });
});

describe('Source checks', () => {
  it('patches the cache in onQueryStarted and does not invalidate tags', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/services/shopping-api.ts'), 'utf8');

    expect(source.match(/onQueryStarted/g) ?? []).toHaveLength(2);
    expect(source).toMatch(/updateQueryData\(\s*['"]getItems['"]\s*,\s*listId/);
    expect(source).toMatch(/\.undo\(\)/);
    expect(source).not.toMatch(/invalidatesTags/);
  });
});
