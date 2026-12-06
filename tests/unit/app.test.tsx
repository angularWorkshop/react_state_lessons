import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react';

import { App } from '../../src/App';
import type { DocumentDraft, DocumentsApi, SaveResult } from '../../src/api/documents-api';
import { makeStore } from '../../src/app/store';
import {
  saveFailed,
  saveRetried,
  saveStarted,
  saveSucceeded,
  selectIsDirty,
} from '../../src/features/autosave/autosave-slice';
import { bodyChanged, previewToggled, titleChanged } from '../../src/features/editor/editor-slice';

interface PendingSave {
  draft: DocumentDraft;
  signal: AbortSignal;
  resolve: (savedAt?: string) => void;
  reject: (error: unknown) => void;
}

// An API that answers only when the test says so. Like a real fetch, it rejects with AbortError on abort
// (unless `respectAbort` is false: then it behaves like a server that has already received the request).
function controllableApi({ respectAbort = true } = {}) {
  const calls: PendingSave[] = [];
  const saveDocument = vi.fn(
    (draft: DocumentDraft, signal: AbortSignal) =>
      new Promise<SaveResult>((resolvePromise, rejectPromise) => {
        calls.push({
          draft,
          signal,
          resolve: (savedAt = '2026-01-01T10:00:00.000Z') => resolvePromise({ savedAt }),
          reject: rejectPromise,
        });
        if (respectAbort) signal?.addEventListener('abort', () => rejectPromise(new DOMException('Aborted', 'AbortError')));
      }),
  );
  const api: DocumentsApi = { saveDocument };
  return { api, saveDocument, calls };
}

const settle = () =>
  act(async () => {
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 0));
  });

describe('Store and listener wiring', () => {
  it('makeStore creates a separate listener middleware for every store', async () => {
    const first = controllableApi();
    const second = controllableApi();
    const storeA = makeStore({ api: first.api });
    makeStore({ api: second.api });

    storeA.dispatch(titleChanged('Only A'));
    await settle();

    expect(first.saveDocument).toHaveBeenCalledTimes(1);
    expect(second.saveDocument).not.toHaveBeenCalled();
  });

  it('saves the current document after an edit: saving → saved', async () => {
    const { api, calls } = controllableApi();
    const store = makeStore({ api });

    store.dispatch(titleChanged('Plan'));
    store.dispatch(bodyChanged('Write the listener'));
    expect(store.getState().autosave.status).toBe('saving');

    await settle();
    expect(calls.at(-1)!.draft).toEqual({ title: 'Plan', body: 'Write the listener' });

    calls.at(-1)!.resolve('2026-03-01T12:00:00.000Z');
    await settle();

    const { autosave, editor } = store.getState();
    expect(autosave.status).toBe('saved');
    expect(autosave.savedRevision).toBe(editor.revision);
    expect(autosave.lastSavedAt).toBe('2026-03-01T12:00:00.000Z');
    expect(selectIsDirty(store.getState())).toBe(false);
  });

  it('ignores actions that do not change the title or the body', async () => {
    const { api, saveDocument } = controllableApi();
    const store = makeStore({ api, preloadedState: { editor: { title: 'Same', body: '', revision: 3, showPreview: false } } });

    store.dispatch(previewToggled());
    store.dispatch(titleChanged('Same'));
    store.dispatch(saveStarted());
    store.dispatch(saveFailed('manual'));
    store.dispatch(saveSucceeded({ revision: 3, savedAt: 'x' }));
    await settle();

    expect(saveDocument).not.toHaveBeenCalled();
  });
});

describe('Failures, retry and races', () => {
  it('a failed save sets status "error" with the message and keeps the document dirty', async () => {
    const { api, calls } = controllableApi();
    const store = makeStore({ api });

    store.dispatch(titleChanged('Draft'));
    await settle();
    calls[0]!.reject(new Error('Network down'));
    await settle();

    expect(store.getState().autosave).toMatchObject({ status: 'error', error: 'Network down' });
    expect(selectIsDirty(store.getState())).toBe(true);
  });

  it('saveRetried saves again and saveStarted clears the old error', async () => {
    const { api, calls, saveDocument } = controllableApi();
    const store = makeStore({ api });

    store.dispatch(titleChanged('Draft'));
    await settle();
    calls[0]!.reject(new Error('Network down'));
    await settle();

    store.dispatch(saveRetried());
    expect(store.getState().autosave).toMatchObject({ status: 'saving', error: null });
    await settle();
    expect(saveDocument).toHaveBeenCalledTimes(2);
    expect(calls[1]!.draft.title).toBe('Draft');

    calls[1]!.resolve();
    await settle();
    expect(store.getState().autosave.status).toBe('saved');
  });

  it('a newer edit aborts the in-flight save, and its late response is ignored', async () => {
    const { api, calls } = controllableApi({ respectAbort: false });
    const store = makeStore({ api });

    store.dispatch(titleChanged('v1'));
    await settle();
    store.dispatch(titleChanged('v2'));
    await settle();

    expect(calls).toHaveLength(2);
    expect(calls[0]!.signal.aborted).toBe(true);
    expect(calls[1]!.signal.aborted).toBe(false);

    // The first request still answers (the server ignored the abort). Nothing may change.
    calls[0]!.resolve('2026-01-01T00:00:01.000Z');
    await settle();
    expect(store.getState().autosave.status).toBe('saving');
    expect(store.getState().autosave.lastSavedAt).toBeNull();

    calls[1]!.resolve('2026-01-01T00:00:02.000Z');
    await settle();
    expect(store.getState().autosave).toMatchObject({
      status: 'saved',
      savedRevision: store.getState().editor.revision,
      lastSavedAt: '2026-01-01T00:00:02.000Z',
    });
  });

  it('a cancelled save is not reported as an error', async () => {
    const { api, calls } = controllableApi();
    const store = makeStore({ api });
    const seen: string[] = [];
    store.subscribe(() => seen.push(store.getState().autosave.status));

    store.dispatch(titleChanged('a'));
    store.dispatch(titleChanged('ab'));
    store.dispatch(titleChanged('abc'));
    await settle();

    expect(seen).not.toContain('error');
    expect(store.getState().autosave).toMatchObject({ status: 'saving', error: null });

    calls.at(-1)!.resolve();
    await settle();
    expect(store.getState().autosave.status).toBe('saved');
  });
});

describe('UI', () => {
  it('shows "No changes" at first, and toggling the preview does not save', async () => {
    const { api, saveDocument } = controllableApi();
    render(<App store={makeStore({ api })} />);

    expect(screen.getByRole('status')).toHaveTextContent('No changes');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Preview' }));
    await settle();

    expect(screen.getByRole('article', { name: 'Preview' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('No changes');
    expect(saveDocument).not.toHaveBeenCalled();
  });

  it('typing shows "Saving…" and then "Saved"', async () => {
    const { api, calls } = controllableApi();
    render(<App store={makeStore({ api })} />);

    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), { target: { value: 'Hello' } });
    expect(screen.getByRole('status')).toHaveTextContent('Saving…');

    await settle();
    act(() => calls[0]!.resolve());
    await settle();
    expect(screen.getByRole('status')).toHaveTextContent('Saved');
  });

  it('shows the error with a Retry button that saves again', async () => {
    const { api, calls } = controllableApi();
    render(<App store={makeStore({ api })} />);

    fireEvent.change(screen.getByRole('textbox', { name: 'Body' }), { target: { value: 'Text' } });
    await settle();
    act(() => calls[0]!.reject(new Error('Server rejected the document')));
    await settle();

    expect(screen.getByRole('status')).toHaveTextContent('Save failed: Server rejected the document');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(screen.getByRole('status')).toHaveTextContent('Saving…');
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();

    await settle();
    act(() => calls[1]!.resolve());
    await settle();
    expect(screen.getByRole('status')).toHaveTextContent('Saved');
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses a typed listener with cancelActiveListeners, pause and signal', () => {
    const listener = read('src/features/autosave/autosave-listener.ts');
    expect(listener).toMatch(/cancelActiveListeners\(\)/);
    expect(listener).toMatch(/\.pause\(/);
    expect(listener).toMatch(/\.signal\b/);

    const store = read('src/app/store.ts');
    expect(store).toMatch(/createListenerMiddleware\(/);
    expect(store).toMatch(/\.prepend\(/);
    expect(store).toMatch(/withTypes</);
  });
});
