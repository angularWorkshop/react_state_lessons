import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createActor, fromPromise } from 'xstate';

import type { UploadFile, UploadResult } from '../../src/api/upload-api';
import { UploadPanel } from '../../src/components/upload-panel';
import {
  MAX_ATTEMPTS,
  RETRY_DELAY_MS,
  UPLOAD_TIMEOUT_MS,
  uploadMachine,
  type UploadInput,
} from '../../src/machines/upload-machine';
import { uploadsMachine } from '../../src/machines/uploads-machine';

type Call = {
  input: UploadInput;
  signal: AbortSignal;
  resolve: (result: UploadResult) => void;
  reject: (error: unknown) => void;
};

// A fake server: every request waits until the test resolves or rejects it.
function createServer() {
  const calls: Call[] = [];
  const uploadFile = fromPromise<UploadResult, UploadInput>(
    ({ input, signal }) =>
      new Promise<UploadResult>((resolvePromise, rejectPromise) => {
        calls.push({ input, signal, resolve: resolvePromise, reject: rejectPromise });
      }),
  );
  const upload = uploadMachine.provide({ actors: { uploadFile } });
  const uploads = uploadsMachine.provide({ actors: { upload } });
  const callsFor = (id: string) => calls.filter((call) => call.input.file.id === id);
  return { calls, callsFor, upload, uploads };
}

const file = (id: string, name = id): UploadFile => ({ id, name, size: 10 });

const flush = () => vi.advanceTimersByTimeAsync(0);
const advance = (ms: number) => vi.advanceTimersByTimeAsync(ms);

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('uploadMachine: one upload', () => {
  function startUpload() {
    const server = createServer();
    const actor = createActor(server.upload, { input: { file: file('a') } });
    actor.start();
    return { ...server, actor, snap: () => actor.getSnapshot() };
  }

  it('invokes uploadFile once with the first attempt and finishes with the url', async () => {
    const { actor, calls, snap } = startUpload();
    expect(snap().value).toBe('uploading');
    expect(calls).toHaveLength(1);
    expect(calls[0]!.input).toEqual({ file: file('a'), attempt: 1 });

    calls[0]!.resolve({ url: 'https://cdn/a' });
    await flush();
    expect(snap().value).toBe('done');
    expect(snap().status).toBe('done');
    expect(snap().context.url).toBe('https://cdn/a');
    actor.stop();
  });

  it('waits RETRY_DELAY_MS after an error, retries, and fails after MAX_ATTEMPTS', async () => {
    const { calls, snap } = startUpload();
    expect(MAX_ATTEMPTS).toBe(3);

    calls[0]!.reject('not an Error');
    await flush();
    expect(snap().value).toBe('waiting');
    expect(snap().context.error).toBe('Upload failed');

    await advance(RETRY_DELAY_MS - 1);
    expect(calls).toHaveLength(1);
    await advance(1);
    expect(snap().value).toBe('uploading');
    expect(calls[1]!.input.attempt).toBe(2);

    calls[1]!.reject(new Error('Server error 500'));
    await flush();
    await advance(RETRY_DELAY_MS);
    calls[2]!.reject(new Error('Disk full'));
    await flush();

    expect(snap().value).toBe('failed');
    expect(snap().context.error).toBe('Disk full');
    await advance(RETRY_DELAY_MS * 5);
    expect(calls).toHaveLength(3);
  });

  it('RETRY from failed starts again from attempt 1', async () => {
    const { actor, calls, snap } = startUpload();
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      calls[attempt]!.reject(new Error('Nope'));
      await flush();
      await advance(RETRY_DELAY_MS);
    }
    expect(snap().value).toBe('failed');

    actor.send({ type: 'RETRY' });
    expect(snap().value).toBe('uploading');
    expect(snap().context).toMatchObject({ attempt: 1, error: null });
    expect(calls).toHaveLength(MAX_ATTEMPTS + 1);
    expect(calls[MAX_ATTEMPTS]!.input.attempt).toBe(1);
  });

  it('times out after UPLOAD_TIMEOUT_MS, aborts the request and ignores its late answer', async () => {
    const { calls, snap } = startUpload();

    await advance(UPLOAD_TIMEOUT_MS - 1);
    expect(snap().value).toBe('uploading');
    await advance(1);
    expect(calls[0]!.signal.aborted).toBe(true);
    expect(snap().value).toBe('waiting');
    expect(snap().context.error).toBe('Timed out');

    calls[0]!.resolve({ url: 'https://cdn/late' });
    await flush();
    expect(snap().value).toBe('waiting');
    expect(snap().context.url).toBeNull();

    await advance(RETRY_DELAY_MS);
    expect(snap().value).toBe('uploading');
    expect(calls[1]!.input.attempt).toBe(2);
  });

  it('CANCEL aborts a running upload and stops a scheduled retry', async () => {
    const first = startUpload();
    first.actor.send({ type: 'CANCEL' });
    expect(first.calls[0]!.signal.aborted).toBe(true);
    expect(first.snap().value).toBe('cancelled');
    expect(first.snap().status).toBe('done');

    const second = startUpload();
    second.calls[0]!.reject(new Error('Nope'));
    await flush();
    second.actor.send({ type: 'CANCEL' });
    await advance(RETRY_DELAY_MS * 3);
    expect(second.snap().value).toBe('cancelled');
    expect(second.calls).toHaveLength(1);
  });
});

describe('uploadsMachine: child actors', () => {
  function startQueue() {
    const server = createServer();
    const actor = createActor(server.uploads);
    actor.start();
    const childState = (id: string) =>
      actor
        .getSnapshot()
        .context.uploads.find((entry) => entry.id === id)
        ?.ref.getSnapshot().value;
    return { ...server, actor, snap: () => actor.getSnapshot(), childState };
  }

  it('ADD spawns one child per new file and skips duplicates', () => {
    const { actor, snap, calls } = startQueue();
    actor.send({ type: 'ADD', files: [file('a'), file('b'), file('a')] });

    expect(snap().context.uploads.map((entry) => entry.id)).toEqual(['a', 'b']);
    expect(Object.keys(snap().children).sort()).toEqual(['upload-a', 'upload-b']);
    expect(calls.map((call) => call.input.file.id)).toEqual(['a', 'b']);

    const before = snap();
    actor.send({ type: 'ADD', files: [file('b')] });
    actor.send({ type: 'ADD', files: [] });
    expect(snap()).toBe(before);

    actor.send({ type: 'ADD', files: [file('b'), file('c')] });
    expect(snap().context.uploads.map((entry) => entry.id)).toEqual(['a', 'b', 'c']);
  });

  it('REMOVE stops the child, so its request is aborted; an unknown id changes nothing', () => {
    const { actor, snap, callsFor } = startQueue();
    actor.send({ type: 'ADD', files: [file('a'), file('b')] });

    actor.send({ type: 'REMOVE', id: 'a' });
    expect(callsFor('a')[0]!.signal.aborted).toBe(true);
    expect(callsFor('b')[0]!.signal.aborted).toBe(false);
    expect(snap().context.uploads.map((entry) => entry.id)).toEqual(['b']);
    expect(snap().children['upload-a']).toBeUndefined();

    const before = snap();
    actor.send({ type: 'REMOVE', id: 'zzz' });
    expect(snap()).toBe(before);
  });

  it('children run independently; CLEAR_FINISHED drops done and cancelled uploads only', async () => {
    const { actor, snap, callsFor, childState } = startQueue();
    actor.send({ type: 'ADD', files: [file('done'), file('cancelled'), file('retrying'), file('running')] });

    callsFor('done')[0]!.resolve({ url: 'https://cdn/done' });
    snap().context.uploads.find((entry) => entry.id === 'cancelled')!.ref.send({ type: 'CANCEL' });
    callsFor('retrying')[0]!.reject(new Error('Nope'));
    await flush();

    expect(childState('done')).toBe('done');
    expect(childState('retrying')).toBe('waiting');
    expect(childState('running')).toBe('uploading');

    actor.send({ type: 'CLEAR_FINISHED' });
    expect(snap().context.uploads.map((entry) => entry.id)).toEqual(['retrying', 'running']);

    const before = snap();
    actor.send({ type: 'CLEAR_FINISHED' });
    expect(snap()).toBe(before);
  });
});

describe('UploadPanel', () => {
  const choose = (...names: string[]) =>
    fireEvent.change(screen.getByLabelText('Choose files'), {
      target: { files: names.map((name) => new File(['12345'], name)) },
    });
  const item = (name: string) => within(screen.getByRole('listitem', { name }));

  it('shows each chosen file with its own status', async () => {
    const server = createServer();
    render(<UploadPanel logic={server.uploads} />);
    expect(screen.getByText('No uploads')).toBeInTheDocument();

    choose('a.txt', 'b.txt');
    expect(item('a.txt').getByText('Uploading (attempt 1 of 3)')).toBeInTheDocument();
    expect(item('b.txt').getByText('Uploading (attempt 1 of 3)')).toBeInTheDocument();
    expect(server.calls[0]!.input.file).toEqual({ id: 'a.txt:5', name: 'a.txt', size: 5 });

    await act(async () => {
      server.calls[0]!.resolve({ url: 'https://cdn/a' });
      await flush();
    });
    expect(item('a.txt').getByText('Done')).toBeInTheDocument();
    expect(item('b.txt').getByText('Uploading (attempt 1 of 3)')).toBeInTheDocument();
    expect(item('a.txt').queryByRole('button', { name: 'Cancel a.txt' })).not.toBeInTheDocument();
  });

  it('Cancel aborts one upload, Remove takes it off the list', () => {
    const server = createServer();
    render(<UploadPanel logic={server.uploads} />);
    choose('a.txt', 'b.txt');

    fireEvent.click(screen.getByRole('button', { name: 'Cancel a.txt' }));
    expect(server.calls[0]!.signal.aborted).toBe(true);
    expect(item('a.txt').getByText('Cancelled')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove b.txt' }));
    expect(server.calls[1]!.signal.aborted).toBe(true);
    expect(screen.queryByRole('listitem', { name: 'b.txt' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear finished' }));
    expect(screen.getByText('No uploads')).toBeInTheDocument();
  });

  it('shows retries, the final error and a Retry button', async () => {
    const server = createServer();
    render(<UploadPanel logic={server.uploads} />);
    choose('broken.txt');

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      await act(async () => {
        server.calls[attempt]!.reject(new Error('Server error 500'));
        await flush();
      });
      if (attempt < MAX_ATTEMPTS - 1) {
        expect(item('broken.txt').getByText('Retrying after error: Server error 500')).toBeInTheDocument();
        await act(() => advance(RETRY_DELAY_MS));
        expect(item('broken.txt').getByText(`Uploading (attempt ${attempt + 2} of 3)`)).toBeInTheDocument();
      }
    }
    expect(item('broken.txt').getByText('Failed: Server error 500')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retry broken.txt' }));
    expect(item('broken.txt').getByText('Uploading (attempt 1 of 3)')).toBeInTheDocument();
    expect(server.calls).toHaveLength(MAX_ATTEMPTS + 1);
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses invoke, fromPromise, spawn, stopChild and after instead of manual timers', () => {
    const child = read('src/machines/upload-machine.ts');
    expect(child).toMatch(/fromPromise/);
    expect(child).toMatch(/invoke\s*:/);
    expect(child).toMatch(/after\s*:/);

    const parent = read('src/machines/uploads-machine.ts');
    expect(parent).toMatch(/spawn\(/);
    expect(parent).toMatch(/stopChild\(/);

    for (const file of ['src/machines/upload-machine.ts', 'src/machines/uploads-machine.ts']) {
      expect(read(file)).not.toMatch(/setTimeout|setInterval/);
    }
    expect(read('src/components/upload-item.tsx')).toMatch(/useSelector\(/);
  });
});
