import '@testing-library/jest-dom/vitest';

import { act, fireEvent, render, screen } from '@testing-library/react';

import { App } from '../../src/App';
import { DRAFT_KEY, PRESENCE_CHANNEL, SAVE_DELAY } from '../../src/config';
import { DRAFT_VERSION, parseDraft } from '../../src/drafts/draft-schema';
import { openChannel, setChannelFactory, type ChannelFactory, type TabChannel } from '../../src/sync/channel';

// ---------------------------------------------------------------------------
// In-memory BroadcastChannel: every channel with the same name gets the message, except the sender.
// Delivery is synchronous to keep tests simple; the real one is asynchronous.

interface Member {
  deliver: (message: unknown) => void;
}

function createBus() {
  const rooms = new Map<string, Set<Member>>();
  const sent: Array<{ name: string; message: unknown }> = [];
  let closed = 0;

  const factory: ChannelFactory = (name) => {
    const room = rooms.get(name) ?? new Set<Member>();
    rooms.set(name, room);
    const listeners = new Set<(message: unknown) => void>();
    const member: Member = { deliver: (message) => listeners.forEach((listener) => listener(message)) };
    room.add(member);
    let isClosed = false;
    return {
      post(message) {
        // like the real thing: a closed channel cannot send
        if (isClosed) throw new Error('InvalidStateError: channel is closed');
        sent.push({ name, message });
        for (const other of [...room]) if (other !== member) other.deliver(message);
      },
      subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      close() {
        isClosed = true;
        room.delete(member);
        closed += 1;
      },
    };
  };

  return {
    factory,
    sent,
    closedCount: () => closed,
    /** A channel that belongs to "another tab". */
    otherTab: () => factory(PRESENCE_CHANNEL),
  };
}

let bus: ReturnType<typeof createBus>;

// ---------------------------------------------------------------------------

const title = () => screen.getByRole('textbox', { name: 'Title' });
const body = () => screen.getByRole('textbox', { name: 'Body' });
const status = () => screen.getByTestId('save-status');
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const stored = () => parseDraft(localStorage.getItem(DRAFT_KEY));

const draftJson = (values: { title: string; body: string }) =>
  JSON.stringify({ version: DRAFT_VERSION, savedAt: 1, ...values });

/** Another tab wrote to localStorage: the value is there, then the storage event arrives. */
function remoteWrite(newValue: string | null, key: string | null = DRAFT_KEY, area: Storage = localStorage) {
  act(() => {
    if (key !== null && area === localStorage) {
      if (newValue === null) localStorage.removeItem(key);
      else localStorage.setItem(key, newValue);
    }
    window.dispatchEvent(new StorageEvent('storage', { key, newValue, storageArea: area }));
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  sessionStorage.clear();
  bus = createBus();
  setChannelFactory(bus.factory);
});

afterEach(() => {
  setChannelFactory(null);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('parseDraft', () => {
  it('reads version 2, migrates version 1 and rejects everything else without throwing', () => {
    expect(parseDraft(draftJson({ title: 'T', body: 'B' }))).toEqual({ version: 2, title: 'T', body: 'B', savedAt: 1 });
    expect(parseDraft(JSON.stringify({ version: 1, text: 'old body' }))).toEqual({
      version: 2,
      title: '',
      body: 'old body',
      savedAt: 0,
    });

    for (const raw of [
      null,
      '{oops',
      '42',
      'null',
      '[]',
      JSON.stringify({ version: 3, title: 'from the future', body: '' }),
      JSON.stringify({ version: 2, title: 1, body: '' }),
      JSON.stringify({ version: 1, text: null }),
      JSON.stringify({ title: 'no version', body: '' }),
    ]) {
      expect(parseDraft(raw)).toBeNull();
    }
  });
});

describe('Saving and restoring', () => {
  it('restores a saved draft on mount and starts clean on broken data', () => {
    localStorage.setItem(DRAFT_KEY, draftJson({ title: 'Hello', body: 'World' }));
    const { unmount } = render(<App tabId="a" />);
    expect(title()).toHaveValue('Hello');
    expect(body()).toHaveValue('World');
    expect(screen.getByText(/Draft restored/)).toBeInTheDocument();
    expect(status()).toHaveTextContent('Saved');
    unmount();

    localStorage.setItem(DRAFT_KEY, '{broken');
    render(<App tabId="a" />);
    expect(title()).toHaveValue('');
    expect(screen.queryByText(/Draft restored/)).not.toBeInTheDocument();
  });

  it('saves once after a pause, in the current schema version', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    render(<App tabId="a" />);

    fireEvent.change(title(), { target: { value: 'H' } });
    wait(200);
    fireEvent.change(title(), { target: { value: 'Hi' } });
    wait(200);
    fireEvent.change(body(), { target: { value: 'text' } });
    expect(status()).toHaveTextContent('Unsaved changes');
    wait(SAVE_DELAY - 1);
    expect(setItem).not.toHaveBeenCalled();

    wait(1);
    expect(setItem).toHaveBeenCalledTimes(1);
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY)!);
    expect(saved).toMatchObject({ version: DRAFT_VERSION, title: 'Hi', body: 'text' });
    expect(typeof saved.savedAt).toBe('number');
    expect(status()).toHaveTextContent('Saved');
  });

  it('removes the key instead of saving an empty form', () => {
    localStorage.setItem(DRAFT_KEY, draftJson({ title: 'Hello', body: '' }));
    render(<App tabId="a" />);

    fireEvent.change(title(), { target: { value: '   ' } });
    wait(SAVE_DELAY);
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
    expect(status()).toHaveTextContent('Saved');
  });

  it('saves right away on pagehide, without waiting for the timer', () => {
    render(<App tabId="a" />);
    fireEvent.change(body(), { target: { value: 'typed just before reload' } });

    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    expect(stored()?.body).toBe('typed just before reload');
  });

  it('Publish clears the draft, and the pending save does not bring it back', () => {
    render(<App tabId="a" />);
    fireEvent.change(title(), { target: { value: 'Saved title' } });
    wait(SAVE_DELAY);
    fireEvent.change(title(), { target: { value: 'Final title' } });

    fireEvent.click(screen.getByRole('button', { name: 'Publish' }));
    expect(screen.getByTestId('published')).toHaveTextContent('Published: Final title');
    expect(title()).toHaveValue('');
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();

    wait(SAVE_DELAY * 4);
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
    expect(screen.getByRole('button', { name: 'Publish' })).toBeDisabled();
  });

  it('Discard draft removes the restored draft', () => {
    localStorage.setItem(DRAFT_KEY, draftJson({ title: 'Old', body: 'idea' }));
    render(<App tabId="a" />);

    fireEvent.click(screen.getByRole('button', { name: 'Discard draft' }));
    expect(title()).toHaveValue('');
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
    expect(screen.queryByText(/Draft restored/)).not.toBeInTheDocument();
  });
});

describe('Changes from other tabs (storage event)', () => {
  it('takes a remote draft silently when there are no local edits, and ignores foreign keys and sessionStorage', () => {
    render(<App tabId="a" />);

    remoteWrite(draftJson({ title: 'From B', body: 'b' }));
    expect(title()).toHaveValue('From B');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    remoteWrite(draftJson({ title: 'Other key', body: '' }), 'draft:other');
    remoteWrite(draftJson({ title: 'Session', body: '' }), DRAFT_KEY, sessionStorage);
    expect(title()).toHaveValue('From B');

    // removed in the other tab (sent or discarded), and localStorage.clear() (key === null)
    remoteWrite(null);
    expect(title()).toHaveValue('');
    remoteWrite(draftJson({ title: 'Again', body: '' }));
    remoteWrite(null, null);
    expect(title()).toHaveValue('');
  });

  it('shows a conflict instead of overwriting local edits, pauses autosave, and "Load their version" takes theirs', () => {
    render(<App tabId="a" />);
    fireEvent.change(title(), { target: { value: 'Mine' } });

    remoteWrite(draftJson({ title: 'Theirs', body: 'from B' }));
    expect(screen.getByRole('alert')).toHaveTextContent('This draft was changed in another tab');
    expect(title()).toHaveValue('Mine');
    expect(status()).toHaveTextContent('Not saved: conflict');
    expect(screen.getByRole('button', { name: 'Publish' })).toBeDisabled();

    wait(SAVE_DELAY * 4);
    expect(stored()?.title).toBe('Theirs');

    fireEvent.click(screen.getByRole('button', { name: 'Load their version' }));
    expect(title()).toHaveValue('Theirs');
    expect(body()).toHaveValue('from B');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(status()).toHaveTextContent('Saved');
  });

  it('"Keep mine" writes the local version immediately', () => {
    render(<App tabId="a" />);
    fireEvent.change(title(), { target: { value: 'Mine' } });
    remoteWrite(draftJson({ title: 'Theirs', body: '' }));

    fireEvent.click(screen.getByRole('button', { name: 'Keep mine' }));
    expect(stored()?.title).toBe('Mine');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(status()).toHaveTextContent('Saved');
  });

  it('a removal elsewhere is not a conflict: local edits are saved as a new draft', () => {
    localStorage.setItem(DRAFT_KEY, draftJson({ title: 'Shared', body: '' }));
    render(<App tabId="a" />);
    fireEvent.change(body(), { target: { value: 'still typing' } });

    remoteWrite(null);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(body()).toHaveValue('still typing');

    wait(SAVE_DELAY);
    expect(stored()).toMatchObject({ title: 'Shared', body: 'still typing' });
  });
});

describe('Presence (BroadcastChannel)', () => {
  it('says hello, answers other tabs, counts each tab once and forgets it on bye', () => {
    render(<App tabId="a" />);
    expect(bus.sent).toContainEqual({ name: PRESENCE_CHANNEL, message: { type: 'hello', tabId: 'a' } });
    expect(screen.queryByTestId('presence')).not.toBeInTheDocument();

    const b = bus.otherTab();
    const fromB: unknown[] = [];
    b.subscribe((message) => fromB.push(message));
    act(() => b.post({ type: 'hello', tabId: 'b' }));
    expect(fromB).toContainEqual({ type: 'here', tabId: 'a' });
    expect(screen.getByTestId('presence')).toHaveTextContent('Also open in 1 other tab');

    act(() => {
      b.post({ type: 'hello', tabId: 'b' });
      b.post({ type: 'here', tabId: 'c' });
      b.post({ type: 'hello', tabId: 'a' }); // its own id: ignored
      b.post('garbage');
      b.post({ type: 'hello' });
    });
    expect(screen.getByTestId('presence')).toHaveTextContent('Also open in 2 other tabs');

    act(() => b.post({ type: 'bye', tabId: 'b' }));
    expect(screen.getByTestId('presence')).toHaveTextContent('Also open in 1 other tab');
  });

  it('on unmount says bye before closing the channel and stops listening to storage', () => {
    const { unmount } = render(<App tabId="a" />);
    const b = bus.otherTab();
    const fromA: unknown[] = [];
    b.subscribe((message) => fromA.push(message));
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    unmount();
    expect(fromA).toContainEqual({ type: 'bye', tabId: 'a' });
    expect(bus.closedCount()).toBe(1);
    expect(removeSpy).toHaveBeenCalledWith('storage', expect.any(Function));
  });
});

describe('Channel factory', () => {
  it('wraps BroadcastChannel, ignores posts after close and falls back to a no-op without it', () => {
    setChannelFactory(null);

    const instances: FakeBroadcastChannel[] = [];
    class FakeBroadcastChannel extends EventTarget {
      posted: unknown[] = [];
      closed = false;
      constructor(public name: string) {
        super();
        instances.push(this);
      }
      postMessage(message: unknown) {
        if (this.closed) throw new Error('InvalidStateError');
        this.posted.push(message);
      }
      close() {
        this.closed = true;
      }
    }
    vi.stubGlobal('BroadcastChannel', FakeBroadcastChannel);

    const channel: TabChannel<string> = openChannel<string>('room');
    const received: string[] = [];
    const unsubscribe = channel.subscribe((message) => received.push(message));
    channel.post('ping');
    instances[0]!.dispatchEvent(new MessageEvent('message', { data: 'pong' }));
    unsubscribe();
    instances[0]!.dispatchEvent(new MessageEvent('message', { data: 'late' }));
    channel.close();
    expect(() => channel.post('after close')).not.toThrow();

    expect(instances[0]!.name).toBe('room');
    expect(instances[0]!.posted).toEqual(['ping']);
    expect(received).toEqual(['pong']);

    vi.stubGlobal('BroadcastChannel', undefined);
    const { unmount } = render(<App tabId="a" />);
    fireEvent.change(title(), { target: { value: 'works without BroadcastChannel' } });
    wait(SAVE_DELAY);
    expect(stored()?.title).toBe('works without BroadcastChannel');
    expect(() => unmount()).not.toThrow();
  });
});
