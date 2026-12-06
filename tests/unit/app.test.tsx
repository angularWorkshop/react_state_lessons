import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { createContactsBackend } from '../../src/server/contacts-backend';
import { contactsApi } from '../../src/services/contacts-api';

const server = createContactsBackend();

beforeEach(() => {
  server.reset();
  vi.stubGlobal('fetch', server.fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const settle = () => act(() => new Promise((done) => setTimeout(done, 80)));
const list = () => within(screen.getByRole('list', { name: 'Contacts' }));
const card = () => within(screen.getByRole('article', { name: 'Contact card' }));
const gets = () => server.log.filter((request) => request.method === 'GET').length;

async function openAlice() {
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Alice Martin' }));
  await screen.findByRole('article', { name: 'Contact card' });
}

function edit(name: string, email: string) {
  fireEvent.change(card().getByRole('textbox', { name: 'Name' }), { target: { value: name } });
  fireEvent.change(card().getByRole('textbox', { name: 'Email' }), { target: { value: email } });
  fireEvent.click(card().getByRole('button', { name: 'Save' }));
}

describe('Pessimistic update', () => {
  it('changes nothing on screen until the server answers', async () => {
    await openAlice();
    const release = server.hold('PUT /contacts/:id');

    edit('Alice Cooper', 'alice@cooper.dev');

    expect(card().getByRole('button', { name: 'Saving…' })).toBeDisabled();
    await settle();
    expect(list().getByRole('button', { name: 'Alice Martin' })).toBeInTheDocument();
    expect(card().getByRole('heading', { name: 'Alice Martin' })).toBeInTheDocument();
    release();
    expect(await card().findByRole('heading', { name: 'Alice Cooper' })).toBeInTheDocument();
  });

  it('writes the server version into the list and the card, without refetching', async () => {
    await openAlice();
    const before = gets();

    edit('  Alice Cooper ', 'ALICE@Cooper.dev');

    expect(await card().findByText('Revision 2')).toBeInTheDocument();
    expect(card().getByRole('heading', { name: 'Alice Cooper' })).toBeInTheDocument();
    expect(card().getByText('alice@cooper.dev')).toBeInTheDocument();
    expect(list().getByRole('button', { name: 'Alice Cooper' })).toBeInTheDocument();
    expect(list().getByText('alice@cooper.dev')).toBeInTheDocument();
    expect(card().getByRole('textbox', { name: 'Email' })).toHaveValue('alice@cooper.dev');
    await settle();
    expect(gets()).toBe(before);
  });

  it('shows the validation message, keeps the typed values and the cache', async () => {
    await openAlice();

    edit('Alice', 'not-an-email');

    expect(await card().findByRole('alert')).toHaveTextContent('Invalid email');
    expect(card().getByRole('textbox', { name: 'Email' })).toHaveValue('not-an-email');
    expect(card().getByText('alice@example.com')).toBeInTheDocument();
    expect(list().getByRole('button', { name: 'Alice Martin' })).toBeInTheDocument();
  });

  it('a dropped connection reads "Could not save"', async () => {
    await openAlice();
    server.once('PUT /contacts/:id', () => ({ networkError: true }));

    edit('Alice', 'alice@example.org');

    expect(await card().findByRole('alert')).toHaveTextContent('Could not save');
    expect(card().getByRole('button', { name: 'Save' })).toBeEnabled();
  });
});

describe('Create with upsert', () => {
  it('appends the created contact after the response and opens it without any GET', async () => {
    render(<App />);
    await screen.findByRole('button', { name: 'Alice Martin' });
    const before = gets();
    const release = server.hold('POST /contacts');

    fireEvent.change(screen.getByRole('textbox', { name: 'New name' }), { target: { value: ' Carol Diaz ' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'New email' }), { target: { value: 'Carol@Example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(screen.getByRole('button', { name: 'Creating…' })).toBeDisabled();
    await settle();
    expect(list().queryByText(/Carol/)).not.toBeInTheDocument();

    release();
    expect(await list().findByRole('button', { name: 'Carol Diaz' })).toBeInTheDocument();
    expect(await card().findByRole('heading', { name: 'Carol Diaz' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'New name' })).toHaveValue('');
    await settle();
    expect(gets()).toBe(before);
  });

  it('a rejected create changes nothing and keeps the form', async () => {
    render(<App />);
    await screen.findByRole('button', { name: 'Alice Martin' });

    fireEvent.change(screen.getByRole('textbox', { name: 'New name' }), { target: { value: 'Dave' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'New email' }), { target: { value: 'dave' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email');
    expect(screen.getByRole('textbox', { name: 'New name' })).toHaveValue('Dave');
    expect(list().getAllByRole('listitem')).toHaveLength(2);
  });
});

describe('updateQueryData vs upsertQueryData', () => {
  it('without a cached list the update leaves the list alone but creates the details entry', async () => {
    const store = makeStore();

    await store.dispatch(contactsApi.endpoints.updateContact.initiate({ id: 2, name: 'Bob', email: 'bob@stone.dev' }));
    await waitFor(() =>
      expect(contactsApi.endpoints.getContact.select(2)(store.getState()).status).toBe('fulfilled'),
    );

    expect(contactsApi.endpoints.getContacts.select()(store.getState()).status).toBe('uninitialized');
    expect(contactsApi.endpoints.getContact.select(2)(store.getState()).data).toEqual({
      id: 2,
      name: 'Bob',
      email: 'bob@stone.dev',
      revision: 2,
    });
    expect(gets()).toBe(0);
  });

  it('a later subscriber to the upserted entry does not hit the server', async () => {
    const store = makeStore();
    await store.dispatch(contactsApi.endpoints.updateContact.initiate({ id: 1, name: 'Al', email: 'al@x.dev' }));
    await waitFor(() =>
      expect(contactsApi.endpoints.getContact.select(1)(store.getState()).status).toBe('fulfilled'),
    );

    const result = await store.dispatch(contactsApi.endpoints.getContact.initiate(1));

    expect(result.data?.name).toBe('Al');
    expect(gets()).toBe(0);
  });
});

describe('Source checks', () => {
  it('updates the cache from the response and does not use tags', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/services/contacts-api.ts'), 'utf8');

    expect(source).toMatch(/await queryFulfilled/);
    expect(source).toMatch(/updateQueryData\(\s*['"]getContacts['"]/);
    expect(source).toMatch(/upsertQueryData\(\s*['"]getContact['"]/);
    expect(source).not.toMatch(/invalidatesTags|providesTags/);
  });
});
