import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Profiler } from 'react';

import { App } from '../../src/App';
import { Column } from '../../src/components/column';
import { selectCardCount, selectColumnCards } from '../../src/store/board-selectors';
import { useBoardStore } from '../../src/store/board-store';

// A fake Redux DevTools extension. It must exist before the store module is evaluated,
// because devtools() looks for it when the store is created.
const devtoolsMock = vi.hoisted(() => {
  const connection = {
    init: vi.fn(),
    send: vi.fn(),
    subscribe: vi.fn(() => () => undefined),
    unsubscribe: vi.fn(),
    error: vi.fn(),
  };
  const extension = { connect: vi.fn(() => connection) };
  Object.assign(window, { __REDUX_DEVTOOLS_EXTENSION__: extension });
  return { connection, extension };
});

const { connection, extension } = devtoolsMock;
const initialConnect = { calls: [...extension.connect.mock.calls], init: [...connection.init.mock.calls] };

beforeEach(() => {
  act(() => {
    useBoardStore.setState(useBoardStore.getInitialState(), true);
  });
  connection.send.mockClear();
});

const store = () => useBoardStore.getState();
const ids = (columnId: 'todo' | 'doing' | 'done') => store().columns[columnId].cardIds;
const sentTypes = () => connection.send.mock.calls.map(([action]) => (action as { type: string }).type);

describe('devtools', () => {
  it('connects once with the store name and sends the initial state', () => {
    expect(initialConnect.calls).toEqual([[expect.objectContaining({ name: 'Kanban board' })]]);
    expect(initialConnect.init).toHaveLength(1);
    expect(initialConnect.init[0]![0]).toMatchObject({ nextId: 1, cards: {} });
  });

  it('addCard trims the title and sends one named action', () => {
    act(() => store().addCard('todo', '  Write tests '));

    expect(store().cards).toEqual({ 'card-1': { id: 'card-1', title: 'Write tests' } });
    expect(ids('todo')).toEqual(['card-1']);
    expect(store().nextId).toBe(2);
    expect(sentTypes()).toEqual(['board/addCard']);
    expect(connection.send.mock.calls[0]![1]).toMatchObject({ cards: { 'card-1': { title: 'Write tests' } } });
  });

  it('actions that change nothing send nothing and keep the state object', () => {
    act(() => store().addCard('todo', 'A'));
    connection.send.mockClear();
    const before = store();

    act(() => {
      store().addCard('todo', '   ');
      store().renameCard('card-1', 'A');
      store().renameCard('missing', 'X');
      store().moveCard('missing', 'done');
      store().moveCard('card-1', 'todo', 0);
      store().removeCard('missing');
      store().clearColumn('done');
    });

    expect(store()).toBe(before);
    expect(connection.send).not.toHaveBeenCalled();
  });
});

describe('immer actions', () => {
  beforeEach(() => {
    act(() => {
      for (const title of ['A', 'B', 'C']) store().addCard('todo', title);
      store().addCard('doing', 'D');
    });
    connection.send.mockClear();
  });

  it('moveCard moves between columns at a clamped index with one devtools entry', () => {
    act(() => store().moveCard('card-1', 'doing', 0));
    expect(ids('todo')).toEqual(['card-2', 'card-3']);
    expect(ids('doing')).toEqual(['card-1', 'card-4']);

    act(() => store().moveCard('card-2', 'doing', 99));
    expect(ids('doing')).toEqual(['card-1', 'card-4', 'card-2']);

    act(() => store().moveCard('card-3', 'done', -5));
    expect(ids('done')).toEqual(['card-3']);

    expect(sentTypes()).toEqual(['board/moveCard', 'board/moveCard', 'board/moveCard']);
  });

  it('moveCard reorders inside one column (the index is the position after the move)', () => {
    act(() => store().moveCard('card-1', 'todo', 2));
    expect(ids('todo')).toEqual(['card-2', 'card-3', 'card-1']);

    act(() => store().moveCard('card-1', 'todo'));
    expect(sentTypes()).toEqual(['board/moveCard']);
  });

  it('renameCard, removeCard and clearColumn update both the column and the cards map', () => {
    act(() => store().renameCard('card-2', '  B2 '));
    expect(store().cards['card-2']).toEqual({ id: 'card-2', title: 'B2' });

    act(() => store().removeCard('card-1'));
    expect(ids('todo')).toEqual(['card-2', 'card-3']);
    expect(store().cards['card-1']).toBeUndefined();

    act(() => store().clearColumn('todo'));
    expect(ids('todo')).toEqual([]);
    expect(Object.keys(store().cards)).toEqual(['card-4']);

    expect(sentTypes()).toEqual(['board/renameCard', 'board/removeCard', 'board/clearColumn']);
  });

  it('keeps untouched parts of the state as the same objects and never mutates the old state', () => {
    const before = store();

    act(() => store().addCard('todo', 'E'));
    const after = store();

    expect(after.columns.doing).toBe(before.columns.doing);
    expect(after.columns.done).toBe(before.columns.done);
    expect(after.cards['card-1']).toBe(before.cards['card-1']);
    expect(after.columns.todo).not.toBe(before.columns.todo);
    expect(before.columns.todo.cardIds).toEqual(['card-1', 'card-2', 'card-3']);
  });

  it('selectors return the cards of a column in order and the total count', () => {
    act(() => store().moveCard('card-3', 'todo', 0));

    expect(selectColumnCards('todo')(store()).map((card) => card.title)).toEqual(['C', 'A', 'B']);
    expect(selectColumnCards('done')(store())).toEqual([]);
    expect(selectCardCount(store())).toBe(4);
  });
});

describe('UI', () => {
  it('adds, moves and deletes cards', () => {
    render(<App />);
    const todo = within(screen.getByRole('region', { name: 'To do' }));

    fireEvent.change(todo.getByRole('textbox', { name: 'New card in To do' }), { target: { value: 'Ship it' } });
    fireEvent.click(todo.getByRole('button', { name: 'Add to To do' }));
    expect(todo.getByRole('heading')).toHaveTextContent('To do (1)');
    expect(screen.getByText('Cards: 1')).toBeInTheDocument();

    fireEvent.click(todo.getByRole('button', { name: 'Move Ship it right' }));
    const doing = within(screen.getByRole('region', { name: 'In progress' }));
    expect(doing.getByText('Ship it')).toBeInTheDocument();
    expect(todo.queryByText('Ship it')).not.toBeInTheDocument();

    fireEvent.click(doing.getByRole('button', { name: 'Delete Ship it' }));
    expect(screen.getByText('Cards: 0')).toBeInTheDocument();
    expect(sentTypes()).toEqual(['board/addCard', 'board/moveCard', 'board/removeCard']);
  });

  it('a column does not re-render when another column changes', () => {
    act(() => store().addCard('done', 'Finished'));
    const onRender = vi.fn();
    render(
      <Profiler id="done" onRender={onRender}>
        <Column columnId="done" />
      </Profiler>,
    );
    const mounted = onRender.mock.calls.length;

    act(() => {
      store().addCard('todo', 'New');
      store().renameCard('card-2', 'Renamed');
      store().moveCard('card-2', 'doing');
    });

    expect(onRender).toHaveBeenCalledTimes(mounted);
  });
});

describe('Source checks', () => {
  it('devtools wraps immer; immer comes from zustand/middleware/immer', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/store/board-store.ts'), 'utf8');

    expect(source).toMatch(/import\s*\{\s*immer\s*\}\s*from\s*['"]zustand\/middleware\/immer['"]/);
    expect(source).toMatch(/devtools\(\s*immer\(/);
  });
});
