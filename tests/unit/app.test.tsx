import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { Profiler, type ReactElement } from 'react';

import { App } from '../../src/App';
import { FilterBar } from '../../src/components/filter-bar';
import { TaskList } from '../../src/components/task-list';
import { TaskStats } from '../../src/components/task-stats';
import { selectVisibleTasks, useTaskStore, type Task } from '../../src/store/task-store';

beforeEach(() => {
  act(() => {
    useTaskStore.setState(useTaskStore.getInitialState(), true);
  });
});

const store = () => useTaskStore.getState();

const seed = (tasks: Array<[string, boolean]>) =>
  act(() => {
    useTaskStore.setState({
      tasks: tasks.map(([title, done], index): Task => ({ id: index + 1, title, done })),
      nextId: tasks.length + 1,
    });
  });

function renderCounted(ui: ReactElement) {
  const onRender = vi.fn();
  render(
    <Profiler id="counted" onRender={onRender}>
      {ui}
    </Profiler>,
  );
  return { renders: () => onRender.mock.calls.length };
}

describe('Store and selectors', () => {
  it('adds trimmed tasks, ignores empty titles and toggles without mutation', () => {
    act(() => {
      store().addTask('  Learn Zustand ');
      store().addTask('   ');
    });
    expect(store().tasks).toEqual([{ id: 1, title: 'Learn Zustand', done: false }]);

    const before = store().tasks;
    act(() => store().toggleTask(1));
    expect(store().tasks[0]!.done).toBe(true);
    expect(before[0]!.done).toBe(false);
  });

  it('clearDone removes finished tasks and does not notify when there is nothing to clear', () => {
    seed([
      ['A', false],
      ['B', true],
    ]);
    act(() => store().clearDone());
    expect(store().tasks.map((task) => task.title)).toEqual(['A']);

    const listener = vi.fn();
    const unsubscribe = useTaskStore.subscribe(listener);
    act(() => store().clearDone());
    unsubscribe();
    expect(listener).not.toHaveBeenCalled();
  });

  it('selectVisibleTasks combines the filter with a trimmed, case-insensitive query', () => {
    seed([
      ['Write tests', false],
      ['Write docs', true],
      ['Ship it', false],
    ]);
    const visible = (filter: 'all' | 'active' | 'done', query: string) =>
      selectVisibleTasks({ ...store(), filter, query }).map((task) => task.title);

    expect(visible('all', '  WRITE ')).toEqual(['Write tests', 'Write docs']);
    expect(visible('active', 'write')).toEqual(['Write tests']);
    expect(visible('done', '')).toEqual(['Write docs']);
    expect(visible('done', 'ship')).toEqual([]);
  });

  it('selectVisibleTasks returns the same array when nothing is filtered out', () => {
    seed([['A', false]]);

    expect(selectVisibleTasks({ ...store(), filter: 'all', query: '   ' })).toBe(store().tasks);
  });
});

describe('UI', () => {
  it('adds, toggles, filters, searches and deletes tasks', () => {
    render(<App />);

    for (const title of ['Write tests', 'Ship it']) {
      fireEvent.change(screen.getByRole('textbox', { name: 'Task title' }), { target: { value: title } });
      fireEvent.click(screen.getByRole('button', { name: 'Add task' }));
    }
    fireEvent.click(screen.getByRole('checkbox', { name: 'Write tests' }));
    expect(screen.getByText('Done: 1 / 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'active' }));
    expect(screen.getByRole('button', { name: 'active' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('Write tests')).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), { target: { value: 'nothing' } });
    expect(screen.getByText('No tasks')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search' }), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete Ship it' }));
    expect(screen.getByText('Done: 1 / 1')).toBeInTheDocument();
  });

  it('"Clear done" is disabled until something is done', () => {
    seed([['A', false]]);
    render(<App />);
    expect(screen.getByRole('button', { name: 'Clear done' })).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'A' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear done' }));
    expect(screen.getByText('Done: 0 / 0')).toBeInTheDocument();
  });
});

describe('Render isolation', () => {
  it('FilterBar does not re-render when tasks change', () => {
    const { renders } = renderCounted(<FilterBar />);
    const mounted = renders();

    act(() => store().addTask('Something new'));
    act(() => store().toggleTask(1));

    expect(renders()).toBe(mounted);
  });

  it('TaskStats ignores the filter, the query and renames, but updates on new tasks', () => {
    seed([['A', false]]);
    const { renders } = renderCounted(<TaskStats />);
    const mounted = renders();

    act(() => store().setFilter('done'));
    act(() => store().setQuery('a'));
    act(() => store().renameTask(1, 'Renamed'));
    expect(renders()).toBe(mounted);

    act(() => store().addTask('Counted'));
    expect(screen.getByText('Done: 0 / 2')).toBeInTheDocument();
  });

  it('TaskList renders a filtered list (a new array) without an update loop', () => {
    seed([
      ['A', false],
      ['B', true],
    ]);
    render(<TaskList />);

    act(() => store().setFilter('active'));
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.queryByText('B')).not.toBeInTheDocument();
  });

  it('TaskList does not re-render when the visible tasks stay the same', () => {
    seed([
      ['A', false],
      ['B', false],
    ]);
    const { renders } = renderCounted(<TaskList />);
    const mounted = renders();

    // Nothing is done, so "active" shows exactly the same two task objects.
    act(() => store().setFilter('active'));
    act(() => store().setQuery(' '));

    expect(renders()).toBe(mounted);
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses useShallow from zustand/react/shallow and never subscribes to the whole store', () => {
    for (const file of ['src/components/task-stats.tsx', 'src/components/task-list.tsx']) {
      const source = read(file);
      expect(source).toMatch(/import\s*\{\s*useShallow\s*\}\s*from\s*['"]zustand\/react\/shallow['"]/);
      expect(source).toMatch(/useShallow\(/);
    }
    for (const file of ['filter-bar', 'task-stats', 'task-list']) {
      expect(read(`src/components/${file}.tsx`)).not.toMatch(/useTaskStore\(\s*\)/);
    }
  });
});
