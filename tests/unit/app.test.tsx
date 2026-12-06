import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { Profiler, useEffect, useState, type ReactElement } from 'react';

import { App } from '../../src/App';
import { counterStore, INITIAL_COUNTER } from '../../src/counter-store';
import { createStore } from '../../src/lib/create-store';
import { shallowEqual } from '../../src/lib/shallow';
import { useStore } from '../../src/lib/use-store';

beforeEach(() => {
  act(() => {
    counterStore.setState(INITIAL_COUNTER);
  });
});

describe('External store — createStore', () => {
  it('merges an object patch into a new state object', () => {
    const store = createStore({ a: 1, b: 'x' });
    const before = store.getState();

    store.setState({ a: 2 });

    expect(store.getState()).toEqual({ a: 2, b: 'x' });
    expect(store.getState()).not.toBe(before);
    expect(before).toEqual({ a: 1, b: 'x' });
  });

  it('accepts an updater function that sees the current state', () => {
    const store = createStore({ count: 1 });

    store.setState((state) => ({ count: state.count + 10 }));
    store.setState((state) => ({ count: state.count * 2 }));

    expect(store.getState().count).toBe(22);
  });

  it('notifies subscribers with the new state already in place and stops after unsubscribe', () => {
    const store = createStore({ count: 0 });
    const seen: number[] = [];

    const unsubscribe = store.subscribe(() => seen.push(store.getState().count));
    store.setState({ count: 1 });
    unsubscribe();
    unsubscribe();
    store.setState({ count: 2 });

    expect(seen).toEqual([1]);
  });

  it('does not notify and keeps the same state object when nothing changed', () => {
    const store = createStore({ count: 0, label: 'a' });
    const listener = vi.fn();
    store.subscribe(listener);
    const before = store.getState();

    store.setState({ count: 0 });
    store.setState((state) => ({ label: state.label }));

    expect(listener).not.toHaveBeenCalled();
    expect(store.getState()).toBe(before);
  });

  it('does not call a listener added during notification for the current change', () => {
    const store = createStore({ count: 0 });
    const late = vi.fn();
    store.subscribe(() => {
      store.subscribe(late);
    });

    store.setState({ count: 1 });
    expect(late).not.toHaveBeenCalled();

    store.setState({ count: 2 });
    expect(late).toHaveBeenCalledTimes(1);
  });
});

describe('External store — shallowEqual', () => {
  it('compares objects and arrays one level deep', () => {
    const shared = { nested: true };

    expect(shallowEqual({ a: 1, b: shared }, { a: 1, b: shared })).toBe(true);
    expect(shallowEqual({ a: 1, b: { nested: true } }, { a: 1, b: { nested: true } })).toBe(false);
    expect(shallowEqual({ a: 1 }, { a: 1, b: undefined })).toBe(false);
    expect(shallowEqual([1, 2], [1, 2])).toBe(true);
    expect(shallowEqual([1, 2], { 0: 1, 1: 2 })).toBe(false);
    expect(shallowEqual({ n: Number.NaN }, { n: Number.NaN })).toBe(true);
    expect(shallowEqual<unknown>(null, {})).toBe(false);
    expect(shallowEqual<unknown>(1, 1)).toBe(true);
  });
});

describe('External store — useStore', () => {
  it('updates the UI after an action', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Increment' }));

    expect(screen.getByText('Count: 1')).toBeInTheDocument();
    expect(screen.getByText('Clicks: 1, last: 1')).toBeInTheDocument();
  });

  it('shares one store between components and resets it', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Step 5' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increment' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increment' }));

    expect(screen.getByText('Count: 10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Step 5' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('Count: 0')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Step 1' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('re-renders a component only when its selected value changes', () => {
    const onRender = vi.fn();

    function StepOnly(): ReactElement {
      const step = useStore(counterStore, (state) => state.step);
      return <span>step={step}</span>;
    }

    render(
      <Profiler id="step" onRender={onRender}>
        <StepOnly />
      </Profiler>,
    );
    const rendersAfterMount = onRender.mock.calls.length;

    act(() => counterStore.setState({ count: 42 }));
    expect(onRender).toHaveBeenCalledTimes(rendersAfterMount);

    act(() => counterStore.setState({ step: 10 }));
    expect(screen.getByText('step=10')).toBeInTheDocument();
  });

  it('keeps an object selection stable with shallowEqual and re-renders only when it really changes', () => {
    const onRender = vi.fn();
    const store = createStore({ a: 1, b: 2, unrelated: 0 });

    function Pair(): ReactElement {
      const pair = useStore(store, (state) => ({ a: state.a, b: state.b }), shallowEqual);
      return (
        <span>
          {pair.a}+{pair.b}
        </span>
      );
    }

    render(
      <Profiler id="pair" onRender={onRender}>
        <Pair />
      </Profiler>,
    );
    const rendersAfterMount = onRender.mock.calls.length;

    act(() => store.setState({ unrelated: 1 }));
    act(() => store.setState({ unrelated: 2 }));
    expect(onRender).toHaveBeenCalledTimes(rendersAfterMount);

    act(() => store.setState({ b: 5 }));
    expect(screen.getByText('1+5')).toBeInTheDocument();
  });

  it('returns the same object reference across parent re-renders when the selection is equal', () => {
    const store = createStore({ a: 1, b: 2 });
    const changes = vi.fn();

    function Child(): ReactElement {
      const pair = useStore(store, (state) => ({ a: state.a, b: state.b }), shallowEqual);
      useEffect(() => {
        changes(pair);
      }, [pair]);
      return <span>child</span>;
    }

    function Parent(): ReactElement {
      const [tick, setTick] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setTick(tick + 1)}>
            Tick {tick}
          </button>
          <Child />
        </>
      );
    }

    render(<Parent />);
    fireEvent.click(screen.getByRole('button', { name: 'Tick 0' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tick 1' }));

    expect(screen.getByRole('button', { name: 'Tick 2' })).toBeInTheDocument();
    expect(changes).toHaveBeenCalledTimes(1);
  });

  it('uses the latest selector when a prop changes', () => {
    const store = createStore({ left: 'L', right: 'R' });

    function Side({ side }: { side: 'left' | 'right' }): ReactElement {
      const value = useStore(store, (state) => state[side]);
      return <span>value={value}</span>;
    }

    const { rerender } = render(<Side side="left" />);
    expect(screen.getByText('value=L')).toBeInTheDocument();

    rerender(<Side side="right" />);
    expect(screen.getByText('value=R')).toBeInTheDocument();
  });

  it('subscribes through store.subscribe and unsubscribes on unmount', () => {
    const store = createStore({ count: 0 });
    const unsubscribe = vi.fn();
    const subscribe = vi.spyOn(store, 'subscribe').mockImplementation(() => unsubscribe);

    function Count(): ReactElement {
      const count = useStore(store, (state) => state.count);
      return <span>{count}</span>;
    }

    const { unmount } = render(<Count />);
    expect(subscribe).toHaveBeenCalled();

    unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });
});

describe('External store — source checks', () => {
  const hookSource = readFileSync(resolve(process.cwd(), 'src/lib/use-store.ts'), 'utf8');

  it('builds useStore on useSyncExternalStore', () => {
    expect(hookSource).toMatch(/useSyncExternalStore\(/);
  });
});
