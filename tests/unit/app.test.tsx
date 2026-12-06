import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { calls, fakeServer } from '../../src/server/fake-server';
import { notesApi } from '../../src/services/notes-api';

beforeEach(() => {
  fakeServer.reset();
});

const settle = () => act(() => new Promise((done) => setTimeout(done, 80)));

async function renderLoaded() {
  render(<App />);
  await screen.findByText(/Buy milk/);
  await screen.findByText('Notes created: 2');
}

function typeAndSubmit(text: string) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: 'Add note' }));
}

describe('Reading through the cache', () => {
  it('loads the list through the query', async () => {
    render(<App />);

    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByText(/Buy milk/)).toBeInTheDocument();
    expect(screen.getByText('Total notes: 2')).toBeInTheDocument();
  });

  it('shares one cache entry between components', async () => {
    await renderLoaded();

    expect(calls.list).toBe(1);
    expect(calls.profile).toBe(1);
  });
});

describe('Mutations and tags', () => {
  it('adding a note saves the trimmed text, refetches the list and the profile, clears the input', async () => {
    await renderLoaded();

    typeAndSubmit('  Learn tags  ');

    expect(screen.getByRole('button', { name: 'Add note' })).toBeDisabled();
    expect(await screen.findByText(/Learn tags/)).toBeInTheDocument();
    expect(await screen.findByText('Notes created: 3')).toBeInTheDocument();
    expect(screen.getByText('Total notes: 3')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('');
    expect(calls.add).toBe(1);
    expect(calls.list).toBe(2);
    expect(calls.profile).toBe(2);
  });

  it('deleting a note refetches the list but not the profile', async () => {
    await renderLoaded();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Buy milk' }));

    await waitFor(() => expect(screen.queryByText(/Buy milk/)).not.toBeInTheDocument());
    await settle();
    expect(calls.remove).toBe(1);
    expect(calls.list).toBe(2);
    expect(calls.profile).toBe(1);
    expect(screen.getByText('Notes created: 2')).toBeInTheDocument();
  });

  it('an empty draft is not sent', async () => {
    await renderLoaded();

    typeAndSubmit('   ');
    await settle();

    expect(calls.add).toBe(0);
  });
});

describe('Failed mutation', () => {
  it('shows the server error and keeps the draft', async () => {
    await renderLoaded();

    typeAndSubmit('buy MILK');

    expect(await screen.findByRole('alert')).toHaveTextContent('Note already exists');
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('buy MILK');
  });

  it('does not refetch anything after a failure', async () => {
    await renderLoaded();

    typeAndSubmit('Buy milk');
    await screen.findByRole('alert');
    await settle();

    expect(calls.add).toBe(1);
    expect(calls.list).toBe(1);
    expect(calls.profile).toBe(1);
  });

  it('the error disappears after the next successful add', async () => {
    await renderLoaded();
    typeAndSubmit('Buy milk');
    await screen.findByRole('alert');

    typeAndSubmit('Something new');

    expect(await screen.findByText(/Something new/)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('The cache lives in the Redux store', () => {
  it('queries and mutations work without React', async () => {
    const store = makeStore();
    const subscription = store.dispatch(notesApi.endpoints.getNotes.initiate());
    await subscription;

    await store.dispatch(notesApi.endpoints.addNote.initiate('From a script'));
    await waitFor(() =>
      expect(notesApi.endpoints.getNotes.select()(store.getState()).data?.map((note) => note.text)).toContain(
        'From a script',
      ),
    );

    expect(calls.list).toBe(2);
    subscription.unsubscribe();
  });

  it('an invalidated entry without subscribers is dropped instead of refetched', async () => {
    const store = makeStore();
    const subscription = store.dispatch(notesApi.endpoints.getNotes.initiate());
    await subscription;
    subscription.unsubscribe();

    await store.dispatch(notesApi.endpoints.addNote.initiate('Nobody is looking'));
    await new Promise((done) => setTimeout(done, 80));

    expect(calls.list).toBe(1);
    expect(notesApi.endpoints.getNotes.select()(store.getState()).status).toBe('uninitialized');
  });
});

describe('Source checks', () => {
  const apiSource = readFileSync(resolve(process.cwd(), 'src/services/notes-api.ts'), 'utf8');

  it('declares both tag types and tags every endpoint', () => {
    expect(apiSource).toMatch(/tagTypes:\s*\[\s*['"]Note['"]\s*,\s*['"]Profile['"]\s*\]/);
    expect(apiSource.match(/providesTags/g) ?? []).toHaveLength(2);
    expect(apiSource.match(/invalidatesTags/g) ?? []).toHaveLength(2);
  });
});
