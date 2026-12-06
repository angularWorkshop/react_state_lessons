import { act, fireEvent, render, screen } from '@testing-library/react';
import { Profiler, type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';

import { App } from '../../src/App';
import { useMediaQuery } from '../../src/browser/use-media-query';
import { ColorScheme, DARK_SCHEME, FontSize, NetworkStatus, NotePreview } from '../../src/components/widgets';

// ---------- matchMedia mock: jsdom has no matchMedia ----------

type ChangeListener = (event: MediaQueryListEvent) => void;

interface FakeMediaQueryList {
  media: string;
  matches: boolean;
  listeners: Set<ChangeListener>;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
}

let lists: Map<string, FakeMediaQueryList>;
let matchMedia: ReturnType<typeof vi.fn>;

function installMatchMedia(initial: Record<string, boolean> = {}): void {
  lists = new Map();
  matchMedia = vi.fn((query: string) => {
    let list = lists.get(query);
    if (!list) {
      const listeners = new Set<ChangeListener>();
      list = {
        media: query,
        matches: initial[query] ?? false,
        listeners,
        addEventListener: vi.fn((_type: string, listener: ChangeListener) => listeners.add(listener)),
        removeEventListener: vi.fn((_type: string, listener: ChangeListener) => listeners.delete(listener)),
      };
      lists.set(query, list);
    }
    return list;
  });
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: matchMedia });
}

function setMatches(query: string, matches: boolean): void {
  const list = lists.get(query);
  if (!list) throw new Error(`nobody asked for ${query}`);
  list.matches = matches;
  act(() => {
    for (const listener of [...list.listeners]) listener({ matches, media: query } as MediaQueryListEvent);
  });
}

// ---------- network and storage helpers ----------

let online = true;

function goOffline(): void {
  online = false;
  act(() => {
    window.dispatchEvent(new Event('offline'));
  });
}

function goOnline(): void {
  online = true;
  act(() => {
    window.dispatchEvent(new Event('online'));
  });
}

/** What another tab does: it writes to the shared storage, and this tab receives a `storage` event. */
function writeFromOtherTab(key: string | null, newValue: string | null): void {
  if (key === null) window.localStorage.clear();
  else if (newValue === null) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, newValue);
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key, newValue, storageArea: window.localStorage }));
  });
}

beforeEach(() => {
  online = true;
  vi.spyOn(window.navigator, 'onLine', 'get').mockImplementation(() => online);
  installMatchMedia();
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

const text = (testId: string) => screen.getByTestId(testId).textContent;

describe('Browser stores — online status', () => {
  it('follows the online and offline events', () => {
    render(<NetworkStatus />);
    expect(text('network')).toBe('Online');

    goOffline();
    expect(text('network')).toBe('Offline');

    goOnline();
    expect(text('network')).toBe('Online');
  });

  it('subscribes once and removes both listeners on unmount', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');

    const { rerender, unmount } = render(<NetworkStatus />);
    rerender(<NetworkStatus />);
    rerender(<NetworkStatus />);

    const added = add.mock.calls.filter(([type]) => type === 'online' || type === 'offline');
    expect(added.map(([type]) => type).sort()).toEqual(['offline', 'online']);

    unmount();
    const removed = remove.mock.calls.filter(([type]) => type === 'online' || type === 'offline');
    expect(removed.map(([type]) => type).sort()).toEqual(['offline', 'online']);
    expect(removed.map(([, listener]) => listener)).toEqual(
      expect.arrayContaining(added.map(([, listener]) => listener)),
    );
  });
});

describe('Browser stores — matchMedia', () => {
  it('shows the current match and updates on change', () => {
    installMatchMedia({ [DARK_SCHEME]: true });
    render(<ColorScheme />);
    expect(text('scheme')).toBe('Dark scheme');

    setMatches(DARK_SCHEME, false);
    expect(text('scheme')).toBe('Light scheme');
  });

  it('moves the subscription to the new list when the query changes', () => {
    installMatchMedia({ '(min-width: 600px)': true, '(min-width: 900px)': false });
    function Wide({ query }: { query: string }): ReactElement {
      return <span data-testid="wide">{useMediaQuery(query) ? 'wide' : 'narrow'}</span>;
    }

    const { rerender } = render(<Wide query="(min-width: 600px)" />);
    expect(text('wide')).toBe('wide');

    rerender(<Wide query="(min-width: 900px)" />);
    expect(text('wide')).toBe('narrow');
    expect(lists.get('(min-width: 600px)')!.listeners.size).toBe(0);
    expect(lists.get('(min-width: 900px)')!.listeners.size).toBe(1);

    setMatches('(min-width: 900px)', true);
    expect(text('wide')).toBe('wide');
  });

  it('does not resubscribe on a re-render with the same query and unsubscribes on unmount', () => {
    const { rerender, unmount } = render(<ColorScheme />);
    rerender(<ColorScheme />);
    rerender(<ColorScheme />);

    const list = lists.get(DARK_SCHEME)!;
    expect(list.addEventListener).toHaveBeenCalledTimes(1);
    expect(list.addEventListener).toHaveBeenCalledWith('change', expect.any(Function));

    unmount();
    expect(list.removeEventListener).toHaveBeenCalledTimes(1);
    expect(list.listeners.size).toBe(0);
  });
});

describe('Browser stores — localStorage', () => {
  it('reads the stored JSON on mount and writes JSON on change', () => {
    window.localStorage.setItem('note', JSON.stringify('saved earlier'));
    render(<App />);

    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('saved earlier');

    fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: 'buy milk' } });
    expect(window.localStorage.getItem('note')).toBe('"buy milk"');
  });

  it('keeps two components with the same key in sync inside one tab', () => {
    render(<App />);

    fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: 'hello' } });
    expect(text('preview')).toBe('Preview: hello');

    fireEvent.click(screen.getByRole('button', { name: 'Clear note' }));
    expect(window.localStorage.getItem('note')).toBeNull();
    expect(text('preview')).toBe('Preview: (empty)');
  });

  it('picks up writes from another tab and ignores other keys', () => {
    const onRender = vi.fn();
    render(
      <Profiler id="preview" onRender={onRender}>
        <NotePreview />
      </Profiler>,
    );

    writeFromOtherTab('note', '"from tab 2"');
    expect(text('preview')).toBe('Preview: from tab 2');

    const renders = onRender.mock.calls.length;
    writeFromOtherTab('unrelated', '"x"');
    expect(onRender).toHaveBeenCalledTimes(renders);
  });

  it('falls back to the initial value after localStorage.clear() in another tab', () => {
    window.localStorage.setItem('settings', JSON.stringify({ fontSize: 20 }));
    render(<FontSize />);
    expect(text('font-size')).toBe('Font size: 20');

    writeFromOtherTab(null, null);
    expect(text('font-size')).toBe('Font size: 14');
  });

  it('uses the initial value when the stored JSON is broken', () => {
    window.localStorage.setItem('settings', '{oops');
    render(<FontSize />);
    expect(text('font-size')).toBe('Font size: 14');

    fireEvent.click(screen.getByRole('button', { name: 'Bigger' }));
    expect(text('font-size')).toBe('Font size: 15');
    expect(JSON.parse(window.localStorage.getItem('settings')!)).toEqual({ fontSize: 15 });
  });

  it('stores objects with an updater and an inline initial value without render loops', () => {
    const onRender = vi.fn();
    render(
      <Profiler id="font" onRender={onRender}>
        <FontSize />
      </Profiler>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bigger' }));
    fireEvent.click(screen.getByRole('button', { name: 'Bigger' }));

    expect(text('font-size')).toBe('Font size: 16');
    expect(onRender.mock.calls.length).toBeLessThanOrEqual(3);
  });

  it('removes its storage listener on unmount', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');

    const { unmount } = render(<NotePreview />);
    const added = add.mock.calls.filter(([type]) => type === 'storage');
    expect(added).toHaveLength(1);

    unmount();
    expect(remove.mock.calls.filter(([type]) => type === 'storage').map(([, listener]) => listener)).toContain(
      added[0]![1],
    );
  });
});

describe('Browser stores — server rendering', () => {
  it('renders with server snapshots and never touches browser APIs', () => {
    online = false;
    window.localStorage.setItem('note', '"client only"');
    matchMedia.mockImplementation(() => {
      throw new Error('matchMedia is not available on the server');
    });

    const html = renderToString(
      <>
        <NetworkStatus />
        <ColorScheme />
        <NotePreview />
      </>,
    );

    expect(html).toContain('Online');
    expect(html).toContain('Light scheme');
    expect(html.replace(/<!-- -->/g, '')).toContain('Preview: (empty)');
  });
});
