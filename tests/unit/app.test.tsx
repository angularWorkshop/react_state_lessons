import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { Profiler, StrictMode } from 'react';

import { App } from '../../src/App';
import { CursorBadge } from '../../src/components/cursor-badge';
import { startAnalytics } from '../../src/lib/analytics';
import { installHotkeys } from '../../src/lib/hotkeys';
import { moveCursor, resetZoom, setTool, zoomIn, zoomOut } from '../../src/store/editor-actions';
import { useEditorStore } from '../../src/store/editor-store';

const cleanups: Array<() => void> = [];

beforeEach(() => {
  act(() => {
    useEditorStore.setState(useEditorStore.getInitialState(), true);
  });
});

afterEach(() => {
  while (cleanups.length) cleanups.pop()!();
  vi.restoreAllMocks();
});

const state = () => useEditorStore.getState();

function withHotkeys() {
  const remove = installHotkeys();
  cleanups.push(remove);
  return remove;
}

function press(key: string, init: KeyboardEventInit = {}, target: Element | Window = window) {
  let prevented = false;
  act(() => {
    prevented = !fireEvent.keyDown(target, { key, ...init });
  });
  return prevented;
}

describe('Actions outside the store', () => {
  it('change the state through setState and clamp the zoom', () => {
    setTool('brush');
    zoomIn();
    zoomIn();
    expect(state()).toMatchObject({ tool: 'brush', zoom: 1.5 });

    for (let i = 0; i < 20; i += 1) zoomIn();
    expect(state().zoom).toBe(4);
    for (let i = 0; i < 20; i += 1) zoomOut();
    expect(state().zoom).toBe(0.25);
    resetZoom();
    expect(state().zoom).toBe(1);
  });

  it('do not notify subscribers when nothing changes; moveCursor rounds coordinates', () => {
    moveCursor(10.4, 19.6);
    expect(state().cursor).toEqual({ x: 10, y: 20 });

    const listener = vi.fn();
    cleanups.push(useEditorStore.subscribe(listener));
    setTool('select');
    resetZoom();
    moveCursor(10.2, 20.1);
    for (let i = 0; i < 20; i += 1) zoomIn();
    zoomIn();

    // Only the steps from 1 to 4 notify: 12 of them.
    expect(listener).toHaveBeenCalledTimes(12);
  });
});

describe('Hotkeys', () => {
  it('map keys to actions and prevent the default action of handled keys', () => {
    withHotkeys();

    expect(press('+')).toBe(true);
    press('=');
    expect(state().zoom).toBe(1.5);
    press('-');
    expect(state().zoom).toBe(1.25);
    press('0');
    expect(state().zoom).toBe(1);

    press('b');
    expect(state().tool).toBe('brush');
    press('e');
    expect(state().tool).toBe('eraser');
    press('v');
    expect(state().tool).toBe('select');

    expect(press('x')).toBe(false);
  });

  it('ignore keys typed into inputs, textareas and contenteditable elements', () => {
    withHotkeys();
    const input = document.createElement('input');
    const textarea = document.createElement('textarea');
    const editable = document.createElement('div');
    editable.setAttribute('contenteditable', 'true');
    const inner = document.createElement('span');
    editable.append(inner);
    document.body.append(input, textarea, editable);

    press('b', {}, input);
    press('+', {}, textarea);
    press('e', {}, inner);

    expect(state()).toMatchObject({ tool: 'select', zoom: 1 });
    input.remove();
    textarea.remove();
    editable.remove();
  });

  it('ignore combinations with Ctrl, Meta and Alt', () => {
    withHotkeys();

    expect(press('-', { ctrlKey: true })).toBe(false);
    press('b', { metaKey: true });
    press('e', { altKey: true });

    expect(state()).toMatchObject({ tool: 'select', zoom: 1 });
  });

  it('cleanup removes the listener', () => {
    const remove = withHotkeys();
    remove();

    press('b');
    expect(state().tool).toBe('select');
  });
});

describe('Analytics', () => {
  it('tracks tool and zoom changes with from/to, nothing at start and nothing for no-ops', () => {
    const track = vi.fn();
    cleanups.push(startAnalytics(track));
    expect(track).not.toHaveBeenCalled();

    setTool('brush');
    setTool('brush');
    zoomIn();

    expect(track.mock.calls).toEqual([
      ['tool_changed', { from: 'select', to: 'brush' }],
      ['zoom_changed', { from: 1, to: 1.25 }],
    ]);
  });

  it('ignores cursor moves and reports both fields of one combined setState', () => {
    const track = vi.fn();
    cleanups.push(startAnalytics(track));

    for (let i = 1; i <= 30; i += 1) moveCursor(i, i);
    expect(track).not.toHaveBeenCalled();

    useEditorStore.setState({ tool: 'eraser', zoom: 2 });
    expect(track).toHaveBeenCalledTimes(2);
  });

  it('stops tracking after the returned function is called', () => {
    const track = vi.fn();
    const stop = startAnalytics(track);
    stop();

    setTool('brush');
    expect(track).not.toHaveBeenCalled();
  });
});

describe('CursorBadge — transient updates', () => {
  it('shows the cursor from the store on mount', () => {
    moveCursor(5, 7);
    render(<CursorBadge />);

    expect(screen.getByTestId('cursor')).toHaveTextContent('x: 5, y: 7');
  });

  it('follows the cursor without re-rendering, even when other fields change', () => {
    const onRender = vi.fn();
    render(
      <Profiler id="badge" onRender={onRender}>
        <CursorBadge />
      </Profiler>,
    );
    const mounted = onRender.mock.calls.length;

    act(() => {
      for (let i = 1; i <= 50; i += 1) moveCursor(i * 2, i);
      setTool('brush');
      zoomIn();
    });

    expect(screen.getByTestId('cursor')).toHaveTextContent('x: 100, y: 50');
    expect(onRender).toHaveBeenCalledTimes(mounted);
  });

  it('unsubscribes on unmount', () => {
    const original = useEditorStore.subscribe;
    const unsubscribe = vi.fn();
    vi.spyOn(useEditorStore, 'subscribe').mockImplementation((listener) => {
      unsubscribe.mockImplementation(original(listener));
      return unsubscribe;
    });

    const { unmount } = render(<CursorBadge />);
    expect(useEditorStore.subscribe).toHaveBeenCalledTimes(1);
    unmount();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});

describe('App', () => {
  it('in StrictMode one key press gives one analytics event and updates the toolbar', () => {
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );

    press('b');
    fireEvent.mouseMove(screen.getByTestId('canvas'), { clientX: 12, clientY: 34 });

    expect(screen.getByText('Tool: brush')).toBeInTheDocument();
    expect(screen.getByTestId('cursor')).toHaveTextContent('x: 12, y: 34');
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['tool_changed: select → brush']);
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('code outside components does not call the hook; the badge uses subscribe', () => {
    for (const file of ['src/store/editor-actions.ts', 'src/lib/hotkeys.ts', 'src/lib/analytics.ts']) {
      expect(read(file)).not.toMatch(/useEditorStore\(/);
    }
    const badge = read('src/components/cursor-badge.tsx');
    expect(badge).toMatch(/useEditorStore\.subscribe\(/);
    expect(badge).not.toMatch(/useEditorStore\(/);
  });
});
