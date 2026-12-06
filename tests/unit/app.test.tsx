import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { App } from '../../src/App';
import { createLoggerMiddleware } from '../../src/app/logger-middleware';
import type { RootState } from '../../src/app/root-reducer';
import { makeStore } from '../../src/app/store';
import { historyCleared, redo, undo, undoable } from '../../src/features/history/undoable';
import {
  shapeAdded,
  shapeMoved,
  shapeRecolored,
  shapeSelected,
  shapesInitialState,
  shapesSlice,
} from '../../src/features/shapes/shapes-slice';

const reducer = undoable(shapesSlice.reducer, { limit: 3, ignore: [shapeSelected.type] });
const init = () => reducer(undefined, { type: '@@test/INIT' });
const apply = (...actions: Array<{ type: string }>) => actions.reduce(reducer, init());
const ids = (state: ReturnType<typeof reducer>) => state.present.items.map((shape) => shape.id);

describe('undoable()', () => {
  it('starts with empty past and future around the slice initial state', () => {
    expect(init()).toEqual({ past: [], present: shapesInitialState, future: [] });
  });

  it('records every change, and undo/redo walk the snapshots', () => {
    const added = apply(shapeAdded('circle'), shapeAdded('square'));
    expect(added.past).toHaveLength(2);
    expect(ids(added)).toEqual([1, 2]);

    const undone = reducer(added, undo());
    expect(ids(undone)).toEqual([1]);
    expect(undone.future).toHaveLength(1);
    expect(undone.future[0]).toBe(added.present);

    const redone = reducer(undone, redo());
    expect(redone.present).toBe(added.present);
    expect(redone.future).toEqual([]);
  });

  it('a new change after undo clears the future', () => {
    const state = apply(shapeAdded('circle'), shapeAdded('square'), undo(), shapeAdded('circle'));
    expect(state.future).toEqual([]);
    expect(state.present.items.map((shape) => shape.kind)).toEqual(['circle', 'circle']);
  });

  it('returns the same object for no-op actions and for undo/redo with nothing to do', () => {
    const empty = init();
    expect(reducer(empty, undo())).toBe(empty);
    expect(reducer(empty, redo())).toBe(empty);
    expect(reducer(empty, historyCleared())).toBe(empty);

    const one = apply(shapeAdded('circle'));
    expect(reducer(one, shapeMoved({ id: 99, dx: 5, dy: 0 }))).toBe(one);
    expect(reducer(one, shapeRecolored({ id: 1, color: one.present.items[0]!.color }))).toBe(one);
    expect(reducer(one, { type: 'something/else' })).toBe(one);
  });

  it('ignored actions change the present but neither the past nor the future', () => {
    const base = apply(shapeAdded('circle'), shapeAdded('square'), undo());
    const selected = reducer(base, shapeSelected(null));

    expect(selected.present.selectedId).toBeNull();
    expect(selected.past).toBe(base.past);
    expect(selected.future).toBe(base.future);
    expect(reducer(selected, redo()).present.items).toHaveLength(2);
  });

  it('keeps at most `limit` steps, dropping the oldest', () => {
    const state = apply(
      shapeAdded('circle'),
      shapeAdded('circle'),
      shapeAdded('circle'),
      shapeAdded('circle'),
      shapeAdded('circle'),
    );
    expect(state.past.map((snapshot) => snapshot.items.length)).toEqual([2, 3, 4]);

    const rewound = apply(...Array(5).fill(shapeAdded('square')), undo(), undo(), undo(), undo());
    expect(rewound.present.items).toHaveLength(2);
    expect(rewound.past).toEqual([]);
  });

  it('historyCleared forgets past and future and keeps the present', () => {
    const state = apply(shapeAdded('circle'), shapeAdded('square'), undo(), historyCleared());
    expect(state.past).toEqual([]);
    expect(state.future).toEqual([]);
    expect(ids(state)).toEqual([1]);
  });
});

describe('Logger middleware', () => {
  it('logs every action after the reducers, with a "changed" flag', () => {
    const log = vi.fn();
    const store = makeStore({ log });
    const seenStateInLog: number[] = [];
    log.mockImplementation(() => seenStateInLog.push(store.getState().shapes.present.items.length));

    store.dispatch(shapeAdded('circle'));
    store.dispatch(shapeMoved({ id: 42, dx: 1, dy: 1 }));
    store.dispatch(undo());

    expect(log.mock.calls.map(([entry]) => entry)).toEqual([
      { type: 'shapes/shapeAdded', changed: true },
      { type: 'shapes/shapeMoved', changed: false },
      { type: 'history/undo', changed: true },
    ]);
    expect(seenStateInLog).toEqual([1, 1, 0]);
  });

  it('returns what the rest of the chain returned and lets non-actions through without logging', () => {
    const log = vi.fn();
    const state = { shapes: init() } as RootState;
    const api = { getState: () => state, dispatch: vi.fn() };
    const next = vi.fn((value: unknown) => ({ handled: value }));
    const invoke = createLoggerMiddleware(log)(api)(next);

    const thunk = () => 'thunk result';
    expect(invoke(thunk)).toEqual({ handled: thunk });
    expect(log).not.toHaveBeenCalled();

    expect(invoke(undo())).toEqual({ handled: undo() });
    expect(log).toHaveBeenCalledWith({ type: 'history/undo', changed: false });
  });

  it('makeStore wires the history reducer, preloadedState and the logger', () => {
    const log = vi.fn();
    const preloaded = apply(shapeAdded('square'));
    const store = makeStore({ log, preloadedState: { shapes: preloaded } });

    store.dispatch(undo());
    expect(store.getState().shapes.present.items).toEqual([]);
    expect(store.getState().shapes.future).toHaveLength(1);
    expect(log).toHaveBeenCalledTimes(1);
  });
});

describe('UI', () => {
  it('Undo and Redo buttons follow the history', () => {
    render(<App store={makeStore({ log: vi.fn() })} />);
    const undoButton = screen.getByRole('button', { name: 'Undo' });
    const redoButton = screen.getByRole('button', { name: 'Redo' });
    expect(undoButton).toBeDisabled();
    expect(redoButton).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Add circle' }));
    fireEvent.click(screen.getByRole('button', { name: 'Move right' }));
    expect(screen.getByText('History: 2 back, 0 forward')).toBeInTheDocument();

    fireEvent.click(undoButton);
    expect(screen.getByText('at (0, 0), #6366f1')).toBeInTheDocument();
    expect(redoButton).toBeEnabled();

    fireEvent.click(redoButton);
    expect(screen.getByText('at (10, 0), #6366f1')).toBeInTheDocument();

    // Selecting is not an undo step.
    fireEvent.click(screen.getByRole('button', { name: 'Circle 1' }));
    expect(screen.getByText('History: 2 back, 0 forward')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear history' }));
    expect(undoButton).toBeDisabled();
    expect(within(screen.getByRole('list', { name: 'Shapes' })).getAllByRole('listitem')).toHaveLength(1);
  });

  it('Ctrl+Z undoes, Ctrl+Shift+Z redoes, and the key listener is removed on unmount', () => {
    const store = makeStore({ log: vi.fn() });
    const { unmount } = render(<App store={store} />);
    act(() => {
      store.dispatch(shapeAdded('circle'));
    });

    fireEvent.keyDown(window, { key: 'z', ctrlKey: true });
    expect(store.getState().shapes.present.items).toHaveLength(0);
    fireEvent.keyDown(window, { key: 'Z', ctrlKey: true, shiftKey: true });
    expect(store.getState().shapes.present.items).toHaveLength(1);
    fireEvent.keyDown(window, { key: 'z' });
    expect(store.getState().shapes.present.items).toHaveLength(1);

    unmount();
    fireEvent.keyDown(window, { key: 'z', ctrlKey: true });
    expect(store.getState().shapes.present.items).toHaveLength(1);
  });
});

describe('Source checks', () => {
  it('the logger is a typed Middleware that guards with isAction', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/app/logger-middleware.ts'), 'utf8');
    expect(source).toMatch(/Middleware<\s*\{\s*\}\s*,\s*RootState\s*>/);
    expect(source).toMatch(/isAction\(/);
  });
});
