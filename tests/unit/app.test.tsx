import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen, within } from '@testing-library/react';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import {
  allToggled,
  completedCleared,
  filterChanged,
  selectRemainingCount,
  selectVisibleTodos,
  todoAdded,
  todoRemoved,
  todoRenamed,
  todoToggled,
} from '../../src/features/todos/todos-slice';

function storeWith(...texts: string[]) {
  const store = makeStore();
  texts.forEach((text) => store.dispatch(todoAdded(text)));
  return store;
}

const ids = (store: ReturnType<typeof makeStore>) => store.getState().todos.items.map((todo) => todo.id);
const texts = (store: ReturnType<typeof makeStore>) => store.getState().todos.items.map((todo) => todo.text);

function addThroughUi(text: string): void {
  fireEvent.change(screen.getByRole('textbox', { name: 'New todo' }), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
}

describe('T14.1 — store factory', () => {
  it('makeStore returns a fresh store on every call', () => {
    const first = storeWith('Only in the first store');
    const second = makeStore();

    expect(first).not.toBe(second);
    expect(second.getState().todos.items).toEqual([]);
  });

  it('makeStore applies preloadedState', () => {
    const store = makeStore({
      todos: { items: [{ id: 'x', text: 'Preloaded', completed: true }], filter: 'completed' },
    });

    expect(texts(store)).toEqual(['Preloaded']);
    expect(store.getState().todos.filter).toBe('completed');
  });
});

describe('T14.1 — reducers', () => {
  it('todoAdded trims the text, generates unique string ids and ignores blank input', () => {
    const store = storeWith('  Learn RTK  ', 'Learn RTK', '   ');

    expect(texts(store)).toEqual(['Learn RTK', 'Learn RTK']);
    expect(store.getState().todos.items.every((todo) => todo.completed === false)).toBe(true);
    const [a, b] = ids(store);
    expect(typeof a).toBe('string');
    expect(a).not.toBe(b);
  });

  it('todoToggled flips one todo, keeps the old state intact and ignores unknown ids', () => {
    const store = storeWith('A', 'B');
    const before = store.getState();

    store.dispatch(todoToggled(ids(store)[0]!));
    expect(store.getState().todos.items.map((todo) => todo.completed)).toEqual([true, false]);
    expect(before.todos.items[0]!.completed).toBe(false);

    const afterToggle = store.getState();
    store.dispatch(todoToggled('missing'));
    expect(store.getState()).toBe(afterToggle);
  });

  it('todoRenamed trims the new text and keeps the old one when the input is blank', () => {
    const store = storeWith('Draft');
    const id = ids(store)[0]!;

    store.dispatch(todoRenamed({ id, text: '  Final  ' }));
    expect(texts(store)).toEqual(['Final']);

    store.dispatch(todoRenamed({ id, text: '   ' }));
    expect(texts(store)).toEqual(['Final']);
  });

  it('todoRemoved deletes exactly one todo', () => {
    const store = storeWith('A', 'B', 'C');

    store.dispatch(todoRemoved(ids(store)[1]!));

    expect(texts(store)).toEqual(['A', 'C']);
  });

  it('allToggled completes everything, then un-completes everything, and leaves an empty list alone', () => {
    const store = storeWith('A', 'B');
    store.dispatch(todoToggled(ids(store)[0]!));

    store.dispatch(allToggled());
    expect(store.getState().todos.items.map((todo) => todo.completed)).toEqual([true, true]);

    store.dispatch(allToggled());
    expect(store.getState().todos.items.map((todo) => todo.completed)).toEqual([false, false]);

    const empty = makeStore();
    const before = empty.getState();
    empty.dispatch(allToggled());
    expect(empty.getState()).toBe(before);
  });

  it('completedCleared removes finished todos and does not create a new state when there is nothing to clear', () => {
    const store = storeWith('A', 'B');
    const untouched = store.getState();
    store.dispatch(completedCleared());
    expect(store.getState()).toBe(untouched);

    store.dispatch(todoToggled(ids(store)[0]!));
    store.dispatch(completedCleared());
    expect(texts(store)).toEqual(['B']);
  });
});

describe('T14.1 — selectors', () => {
  it('filters visible todos, counts the remaining ones and returns the same array for the same state', () => {
    const store = storeWith('A', 'B', 'C');
    store.dispatch(todoToggled(ids(store)[1]!));
    store.dispatch(filterChanged('active'));
    const state = store.getState();

    expect(selectVisibleTodos(state).map((todo) => todo.text)).toEqual(['A', 'C']);
    expect(selectVisibleTodos(state)).toBe(selectVisibleTodos(state));
    expect(selectRemainingCount(state)).toBe(2);
  });
});

describe('T14.1 — UI', () => {
  it('adds, completes, filters and clears todos', () => {
    render(<App />);
    addThroughUi('Write slice');
    addThroughUi('   ');
    addThroughUi('Write selectors');

    const list = screen.getByRole('list', { name: 'Todos' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Clear completed' })).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Write slice' }));
    expect(screen.getByText('1 items left')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'completed' }));
    expect(screen.getByText('Write slice')).toBeInTheDocument();
    expect(screen.queryByText('Write selectors')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear completed' }));
    fireEvent.click(screen.getByRole('button', { name: 'all' }));
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
  });

  it('two App instances do not share a store', () => {
    render(<App />);
    render(<App />);
    const [firstInput] = screen.getAllByRole('textbox', { name: 'New todo' });
    fireEvent.change(firstInput!, { target: { value: 'Only here' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Add' })[0]!);

    expect(screen.getAllByText('Only here')).toHaveLength(1);
  });
});

describe('T14.1 — source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('creates typed hooks with withTypes', () => {
    const hooks = read('src/app/hooks.ts');
    expect(hooks).toMatch(/useDispatch\.withTypes<AppDispatch>\(\)/);
    expect(hooks).toMatch(/useSelector\.withTypes<RootState>\(\)/);
  });
});
