import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { App } from '../../src/App';
import type { Note, NotesApi } from '../../src/api/notes-api';
import { makeStore } from '../../src/app/store';
import { SEARCH_DEBOUNCE_MS, UNDO_WINDOW_MS } from '../../src/features/notes/notes-listeners';
import {
  connectionChanged,
  deleteUndone,
  noteDeleted,
  queryChanged,
  searchCancelled,
  selectVisibleNotes,
} from '../../src/features/notes/notes-slice';

interface Deferred<T> {
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
}

interface SearchCall extends Deferred<Note[]> {
  query: string;
  signal: AbortSignal;
}

// Requests answer only when the test says so. Search rejects with AbortError on abort,
// unless `respectAbort` is false (a server that has already received the request).
function controllableApi({ respectAbort = true } = {}) {
  const searches: SearchCall[] = [];
  const deletes: Array<Deferred<void> & { id: string }> = [];
  const searchNotes = vi.fn(
    (query: string, signal: AbortSignal) =>
      new Promise<Note[]>((resolvePromise, rejectPromise) => {
        searches.push({ query, signal, resolve: resolvePromise, reject: rejectPromise });
        if (respectAbort) signal?.addEventListener('abort', () => rejectPromise(new DOMException('Aborted', 'AbortError')));
      }),
  );
  const deleteNote = vi.fn(
    (id: string) =>
      new Promise<void>((resolvePromise, rejectPromise) => {
        deletes.push({ id, resolve: resolvePromise, reject: rejectPromise });
      }),
  );
  const api: NotesApi = { searchNotes, deleteNote };
  return { api, searchNotes, deleteNote, searches, deletes };
}

const NOTES: Note[] = [
  { id: 'a', title: 'Alpha' },
  { id: 'b', title: 'Beta' },
  { id: 'c', title: 'Gamma' },
];

function setup(options?: { respectAbort?: boolean }) {
  const mock = controllableApi(options);
  const store = makeStore({
    api: mock.api,
    preloadedState: {
      notes: {
        items: NOTES,
        pendingDeleteIds: [],
        deleteError: null,
        online: true,
        query: '',
        search: { status: 'idle', results: [], error: null },
      },
    },
  });
  return { ...mock, store };
}

const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

const titles = (notes: Note[]) => notes.map((note) => note.title);

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Debounced search', () => {
  it('sends one request with the trimmed query 300 ms after the last keystroke', async () => {
    const { store, searchNotes } = setup();

    for (const text of ['r', 're', 'rea', ' react ']) {
      store.dispatch(queryChanged(text));
      await advance(100);
    }
    expect(searchNotes).not.toHaveBeenCalled();

    await advance(SEARCH_DEBOUNCE_MS - 100);
    expect(searchNotes).toHaveBeenCalledTimes(1);
    expect(searchNotes.mock.calls[0]![0]).toBe('react');
  });

  it('goes loading → succeeded and stores the results', async () => {
    const { store, searches } = setup();

    store.dispatch(queryChanged('al'));
    await advance(SEARCH_DEBOUNCE_MS);
    expect(store.getState().notes.search.status).toBe('loading');

    searches[0]!.resolve([NOTES[0]!]);
    await advance(0);
    expect(store.getState().notes.search).toEqual({ status: 'succeeded', results: [NOTES[0]], error: null });
  });

  it('a new query aborts the request in flight, and its late answer is ignored', async () => {
    const { store, searches } = setup({ respectAbort: false });

    store.dispatch(queryChanged('al'));
    await advance(SEARCH_DEBOUNCE_MS);
    store.dispatch(queryChanged('be'));
    expect(searches[0]!.signal.aborted).toBe(true);

    searches[0]!.resolve([NOTES[0]!]);
    await advance(0);
    expect(store.getState().notes.search.results).toEqual([]);

    await advance(SEARCH_DEBOUNCE_MS);
    searches[1]!.resolve([NOTES[1]!]);
    await advance(0);
    expect(titles(store.getState().notes.search.results)).toEqual(['Beta']);
  });

  it('an empty query clears the results at once and drops the pending search', async () => {
    const { store, searches, searchNotes } = setup();

    store.dispatch(queryChanged('al'));
    await advance(SEARCH_DEBOUNCE_MS);
    searches[0]!.resolve([NOTES[0]!]);
    await advance(0);

    store.dispatch(queryChanged('ga'));
    await advance(100);
    store.dispatch(queryChanged('   '));
    expect(store.getState().notes.search).toEqual({ status: 'idle', results: [], error: null });

    await advance(1000);
    expect(searchNotes).toHaveBeenCalledTimes(1);
  });

  it('"Cancel search" stops both the debounce wait and the request in flight', async () => {
    const { store, searches, searchNotes } = setup();

    store.dispatch(queryChanged('al'));
    await advance(100);
    store.dispatch(searchCancelled());
    await advance(1000);
    expect(searchNotes).not.toHaveBeenCalled();

    store.dispatch(queryChanged('be'));
    await advance(SEARCH_DEBOUNCE_MS);
    store.dispatch(searchCancelled());
    await advance(0);
    expect(searches[0]!.signal.aborted).toBe(true);
    expect(store.getState().notes.search.status).toBe('idle');
  });

  it('a failed request sets status "failed" with the message', async () => {
    const { store, searches } = setup();

    store.dispatch(queryChanged('al'));
    await advance(SEARCH_DEBOUNCE_MS);
    searches[0]!.reject(new Error('Search is down'));
    await advance(0);

    expect(store.getState().notes.search).toMatchObject({ status: 'failed', error: 'Search is down' });
  });
});

describe('Delete with undo', () => {
  it('hides the note at once and calls the API only after the undo window', async () => {
    const { store, deleteNote, deletes } = setup();

    store.dispatch(noteDeleted('a'));
    expect(titles(selectVisibleNotes(store.getState()))).toEqual(['Beta', 'Gamma']);
    await advance(UNDO_WINDOW_MS - 1);
    expect(deleteNote).not.toHaveBeenCalled();

    await advance(1);
    expect(deleteNote).toHaveBeenCalledWith('a');
    deletes[0]!.resolve();
    await advance(0);
    expect(titles(store.getState().notes.items)).toEqual(['Beta', 'Gamma']);
    expect(store.getState().notes.pendingDeleteIds).toEqual([]);
  });

  it('undo inside the window restores the note and never calls the API', async () => {
    const { store, deleteNote } = setup();

    store.dispatch(noteDeleted('a'));
    await advance(2000);
    store.dispatch(deleteUndone('a'));
    await advance(UNDO_WINDOW_MS * 2);

    expect(deleteNote).not.toHaveBeenCalled();
    expect(titles(selectVisibleNotes(store.getState()))).toEqual(['Alpha', 'Beta', 'Gamma']);
  });

  it('every note has its own window; a repeated delete of the same note is ignored', async () => {
    const { store, deleteNote, deletes } = setup();

    store.dispatch(noteDeleted('a'));
    store.dispatch(noteDeleted('a'));
    await advance(1000);
    store.dispatch(noteDeleted('b'));
    store.dispatch(deleteUndone('b'));
    store.dispatch(noteDeleted('c'));
    await advance(UNDO_WINDOW_MS);

    expect(deleteNote.mock.calls.map(([id]) => id)).toEqual(['a', 'c']);
    deletes.forEach((call) => call.resolve());
    await advance(0);
    expect(titles(store.getState().notes.items)).toEqual(['Beta']);
  });

  it('a failed delete brings the note back and stores the error', async () => {
    const { store, deletes } = setup();

    store.dispatch(noteDeleted('b'));
    await advance(UNDO_WINDOW_MS);
    deletes[0]!.reject(new Error('Forbidden'));
    await advance(0);

    expect(titles(selectVisibleNotes(store.getState()))).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(store.getState().notes.deleteError).toBe('Forbidden');
  });

  it('offline, the delete waits for the connection, and undo still works meanwhile', async () => {
    const { store, deleteNote } = setup();
    store.dispatch(connectionChanged(false));

    store.dispatch(noteDeleted('a'));
    store.dispatch(noteDeleted('b'));
    await advance(UNDO_WINDOW_MS * 3);
    expect(deleteNote).not.toHaveBeenCalled();

    store.dispatch(deleteUndone('b'));
    store.dispatch(connectionChanged(true));
    await advance(0);
    expect(deleteNote.mock.calls.map(([id]) => id)).toEqual(['a']);
  });
});

describe('UI', () => {
  it('search box, status line, results, delete toast and Undo work together', async () => {
    const { store, searches } = setup();
    render(<App store={store} />);

    fireEvent.change(screen.getByRole('textbox', { name: 'Search notes' }), { target: { value: 'gam' } });
    await advance(SEARCH_DEBOUNCE_MS);
    expect(within(screen.getByRole('region', { name: 'Search' })).getByRole('status')).toHaveTextContent('Searching…');
    await act(async () => searches[0]!.resolve([NOTES[2]!]));
    expect(within(screen.getByRole('list', { name: 'Search results' })).getByText('Gamma')).toBeInTheDocument();
    expect(screen.getByText('1 found')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Alpha' }));
    expect(within(screen.getByRole('list', { name: 'All notes' })).queryByText('Alpha')).not.toBeInTheDocument();
    expect(screen.getByText('Deleted «Alpha»')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Undo delete Alpha' }));
    expect(within(screen.getByRole('list', { name: 'All notes' })).getByText('Alpha')).toBeInTheDocument();
  });
});

describe('Source checks', () => {
  it('debounces with cancelActiveListeners + delay and waits with take and condition', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/features/notes/notes-listeners.ts'), 'utf8');
    expect(source).toMatch(/cancelActiveListeners\(\)/);
    expect(source).toMatch(/\.delay\(/);
    expect(source).toMatch(/\.take\(/);
    expect(source).toMatch(/\.condition\(/);
    expect(source).not.toMatch(/setTimeout/);
  });
});
