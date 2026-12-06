import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Profiler } from 'react';
import { Provider } from 'react-redux';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { ProjectColumn } from '../../src/features/tasks/project-column';
import {
  makeSelectProjectStats,
  makeSelectProjectTasks,
  selectTaskById,
  selectTasksByProject,
} from '../../src/features/tasks/task-selectors';
import { PROJECTS, taskAdded, taskToggled } from '../../src/features/tasks/tasks-slice';
import { compactToggled, noteChanged } from '../../src/features/ui/ui-slice';

const titles = (tasks: { title: string }[]) => tasks.map((task) => task.title);

describe('T15.2 — parametric selectors', () => {
  it('selectTaskById returns the task from the state or undefined', () => {
    const state = makeStore().getState();

    expect(selectTaskById(state, 't3')).toBe(state.tasks.items[2]);
    expect(selectTaskById(state, 'missing')).toBeUndefined();
  });

  it('selectTasksByProject filters by the argument and is memoized for the same arguments', () => {
    const state = makeStore().getState();

    expect(titles(selectTasksByProject(state, 'web'))).toEqual(['Landing page', 'Pricing table', 'Contact form']);
    expect(titles(selectTasksByProject(state, 'app'))).toEqual(['Login screen', 'Push notifications']);
    expect(selectTasksByProject(state, 'ops')).toEqual([]);
    expect(selectTasksByProject(state, 'web')).toBe(selectTasksByProject(state, 'web'));
  });
});

describe('T15.2 — selector factories', () => {
  it('makeSelectProjectTasks creates a new, independent selector on every call', () => {
    const first = makeSelectProjectTasks();
    const second = makeSelectProjectTasks();
    const state = makeStore().getState();

    expect(first).not.toBe(second);
    expect(titles(first(state, 'app'))).toEqual(['Login screen', 'Push notifications']);
    expect(titles(second(state, 'web'))).toHaveLength(3);
  });

  it('each instance keeps its array when another project changes', () => {
    const store = makeStore();
    const selectWeb = makeSelectProjectTasks();
    const selectApp = makeSelectProjectTasks();
    const web = selectWeb(store.getState(), 'web');
    const app = selectApp(store.getState(), 'app');

    store.dispatch(taskToggled('t3'));

    expect(selectWeb(store.getState(), 'web')).toBe(web);
    expect(selectApp(store.getState(), 'app')).not.toBe(app);
    expect(selectApp(store.getState(), 'app')[0]!.done).toBe(true);
  });

  it('an instance returns a new array when its own project changes', () => {
    const store = makeStore();
    const selectWeb = makeSelectProjectTasks();
    const before = selectWeb(store.getState(), 'web');

    store.dispatch(taskAdded({ projectId: 'web', title: 'Footer', estimate: 1 }));

    const after = selectWeb(store.getState(), 'web');
    expect(after).not.toBe(before);
    expect(titles(after)).toContain('Footer');
  });

  it('an empty project keeps the same empty array', () => {
    const store = makeStore();
    const selectOps = makeSelectProjectTasks();
    const before = selectOps(store.getState(), 'ops');

    store.dispatch(taskToggled('t1'));
    store.dispatch(taskAdded({ projectId: 'app', title: 'Dark mode', estimate: 2 }));

    expect(selectOps(store.getState(), 'ops')).toBe(before);
  });

  it('makeSelectProjectStats counts tasks and hours and keeps the object while other projects change', () => {
    const store = makeStore();
    const selectStats = makeSelectProjectStats();
    const web = selectStats(store.getState(), 'web');
    expect(web).toEqual({ total: 3, done: 1, hoursLeft: 7 });
    expect(makeSelectProjectStats()(store.getState(), 'ops')).toEqual({ total: 0, done: 0, hoursLeft: 0 });

    store.dispatch(taskToggled('t5'));
    expect(selectStats(store.getState(), 'web')).toBe(web);

    store.dispatch(taskToggled('t1'));
    expect(selectStats(store.getState(), 'web')).toEqual({ total: 3, done: 2, hoursLeft: 2 });
  });
});

describe('T15.2 — columns', () => {
  function renderColumns() {
    const store = makeStore();
    const renders: Record<string, number> = { web: 0, app: 0 };
    render(
      <Provider store={store}>
        {PROJECTS.slice(0, 2).map((project) => (
          <Profiler key={project.id} id={project.id} onRender={(id) => (renders[id]! += 1)}>
            <ProjectColumn project={project} compact={false} />
          </Profiler>
        ))}
      </Provider>,
    );
    return { store, renders };
  }

  it('a change in one project re-renders only its column', () => {
    const { store, renders } = renderColumns();
    const before = { ...renders };

    act(() => {
      store.dispatch(taskToggled('t3'));
    });

    expect(renders.web).toBe(before.web);
    expect(renders.app).toBeGreaterThan(before.app!);
    expect(screen.getByTestId('stats-app')).toHaveTextContent('1/2 done · 13h left');
  });

  it('actions outside the tasks slice do not re-render columns', () => {
    const { store, renders } = renderColumns();
    const before = { ...renders };

    act(() => {
      store.dispatch(noteChanged('standup at 10'));
      store.dispatch(compactToggled());
    });

    expect(renders).toEqual(before);
  });
});

describe('T15.2 — UI', () => {
  it('toggles and adds tasks, stats follow', () => {
    render(<App />);
    const website = screen.getByRole('region', { name: 'Website' });

    fireEvent.click(within(website).getByRole('checkbox', { name: /Landing page/ }));
    expect(screen.getByTestId('stats-web')).toHaveTextContent('2/3 done · 2h left');

    const infra = screen.getByRole('region', { name: 'Infra' });
    expect(within(infra).getByText('No tasks')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox', { name: 'Task title' }), { target: { value: 'Backups' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Project' }), { target: { value: 'ops' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }));

    expect(within(infra).getByRole('checkbox', { name: /Backups/ })).toBeInTheDocument();
    expect(screen.getByTestId('stats-ops')).toHaveTextContent('0/1 done · 1h left');
  });
});

describe('T15.2 — source checks', () => {
  it('ProjectColumn creates its selectors once per instance with useMemo', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/features/tasks/project-column.tsx'), 'utf8');

    expect(source).toMatch(/useMemo\(\s*(\(\)\s*=>\s*)?makeSelectProjectTasks/);
    expect(source).toMatch(/useMemo\(\s*(\(\)\s*=>\s*)?makeSelectProjectStats/);
  });
});
