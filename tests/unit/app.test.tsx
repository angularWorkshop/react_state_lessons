import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Profiler } from 'react';

import { App } from '../../src/App';
import { Checklist, ChecklistRow } from '../../src/components/checklist';
import { ChecklistProvider, useChecklist } from '../../src/store/checklist-context';
import { createChecklistStore } from '../../src/store/checklist-store';
import { useUiStore } from '../../src/store/ui-store';
import { renderWithChecklist, resetGlobalStores } from '../../src/test-utils';

// The course tests rely on YOUR test infrastructure from src/test-utils.tsx.
afterEach(() => {
  resetGlobalStores();
});

const titles = (store: ReturnType<typeof createChecklistStore>) => store.getState().items.map((item) => item.title);

describe('createChecklistStore', () => {
  it('builds the initial items with the same rules as add', () => {
    const store = createChecklistStore(['  Passport ', '', 'passport', 'Charger']);

    expect(store.getState().items).toEqual([
      { id: 1, title: 'Passport', done: false },
      { id: 2, title: 'Charger', done: false },
    ]);
  });

  it('every call gives an independent store with its own ids', () => {
    const packing = createChecklistStore(['Passport']);
    const groceries = createChecklistStore();

    packing.getState().add('Charger');
    groceries.getState().add('Milk');

    expect(titles(packing)).toEqual(['Passport', 'Charger']);
    expect(groceries.getState().items).toEqual([{ id: 1, title: 'Milk', done: false }]);
  });

  it('toggle, remove and clearDone work; clearDone with nothing done stays silent', () => {
    const store = createChecklistStore(['A', 'B', 'C']);
    store.getState().toggle(1);
    store.getState().remove(3);
    store.getState().clearDone();
    expect(titles(store)).toEqual(['B']);

    const listener = vi.fn();
    store.subscribe(listener);
    store.getState().clearDone();
    store.getState().add('  ');
    expect(listener).not.toHaveBeenCalled();
  });

  it('resets to its own initial state with setState(getInitialState(), true)', () => {
    const store = createChecklistStore(['Passport']);
    store.getState().add('Charger');
    store.getState().toggle(1);

    store.setState(store.getInitialState(), true);
    expect(store.getState().items).toEqual([{ id: 1, title: 'Passport', done: false }]);

    store.getState().add('Charger');
    expect(store.getState().items[1]).toEqual({ id: 2, title: 'Charger', done: false });
  });
});

describe('ChecklistProvider and useChecklist', () => {
  it('two checklists on one page do not share state', () => {
    render(<App />);
    const packing = within(screen.getByRole('region', { name: 'Packing' }));
    const groceries = within(screen.getByRole('region', { name: 'Groceries' }));

    fireEvent.change(packing.getByRole('textbox', { name: 'New item in Packing' }), { target: { value: 'Socks' } });
    fireEvent.click(packing.getByRole('button', { name: 'Add to Packing' }));
    fireEvent.click(groceries.getByRole('checkbox', { name: 'Milk' }));

    expect(packing.getByText('0 of 3 done')).toBeInTheDocument();
    expect(groceries.getByText('1 of 1 done')).toBeInTheDocument();
    expect(groceries.queryByText('Socks')).not.toBeInTheDocument();
  });

  it('useChecklist outside a provider throws a clear error', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function Orphan() {
      useChecklist((state) => state.items);
      return null;
    }

    expect(() => render(<Orphan />)).toThrow('useChecklist must be used inside <ChecklistProvider>');
    spy.mockRestore();
  });

  it('creates the store once: new initialItems on re-render do not reset the list', () => {
    const { rerender } = render(
      <ChecklistProvider initialItems={['Passport']}>
        <Checklist title="Packing" />
      </ChecklistProvider>,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: 'Passport' }));

    rerender(
      <ChecklistProvider initialItems={['Tickets']}>
        <Checklist title="Packing" />
      </ChecklistProvider>,
    );

    expect(screen.getByRole('checkbox', { name: 'Passport' })).toBeChecked();
    expect(screen.queryByText('Tickets')).not.toBeInTheDocument();
  });

  it('a new key remounts the provider with a fresh store', () => {
    const { rerender } = render(
      <ChecklistProvider key="trip-1" initialItems={['Passport']}>
        <Checklist title="Packing" />
      </ChecklistProvider>,
    );
    fireEvent.click(screen.getByRole('checkbox', { name: 'Passport' }));

    rerender(
      <ChecklistProvider key="trip-2" initialItems={['Tickets']}>
        <Checklist title="Packing" />
      </ChecklistProvider>,
    );

    expect(screen.getByRole('checkbox', { name: 'Tickets' })).not.toBeChecked();
    expect(screen.queryByText('Passport')).not.toBeInTheDocument();
  });

  it('a row re-renders only when its own item changes', () => {
    const onRender = vi.fn();
    const { store } = renderWithChecklist(
      <Profiler id="row-1" onRender={onRender}>
        <ChecklistRow id={1} />
      </Profiler>,
      { initialItems: ['A', 'B'] },
    );
    const mounted = onRender.mock.calls.length;

    act(() => {
      store.getState().toggle(2);
      store.getState().add('C');
    });
    expect(onRender).toHaveBeenCalledTimes(mounted);

    act(() => store.getState().toggle(1));
    expect(onRender).toHaveBeenCalledTimes(mounted + 1);
  });
});

describe('Test infrastructure (src/test-utils.tsx)', () => {
  it('renderWithChecklist returns the store that drives the rendered tree', () => {
    const { store } = renderWithChecklist(<Checklist title="Packing" />, { initialItems: ['Passport'] });
    expect(screen.getByText('0 of 1 done')).toBeInTheDocument();

    act(() => store.getState().add('Charger'));
    expect(screen.getByRole('checkbox', { name: 'Charger' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Passport' }));
    expect(store.getState().items[0]!.done).toBe(true);
  });

  it('renderWithChecklist uses a store passed in options', () => {
    const prepared = createChecklistStore(['Prepared']);
    const { store } = renderWithChecklist(<Checklist title="Packing" />, { store: prepared });

    expect(store).toBe(prepared);
    expect(screen.getByRole('checkbox', { name: 'Prepared' })).toBeInTheDocument();
  });

  it('every renderWithChecklist call gets a fresh store', () => {
    const first = renderWithChecklist(<Checklist title="One" />);
    act(() => first.store.getState().add('Leaked?'));
    first.unmount();

    const second = renderWithChecklist(<Checklist title="Two" />);

    expect(second.store).not.toBe(first.store);
    expect(second.store.getState().items).toEqual([]);
    expect(screen.queryByText('Leaked?')).not.toBeInTheDocument();
  });

  describe('resetGlobalStores (these two tests run in order)', () => {
    it('step 1: a test switches the global compact mode on', () => {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: 'Compact mode' }));

      expect(useUiStore.getState().compact).toBe(true);
    });

    it('step 2: the next test starts with the initial global state and working actions', () => {
      expect(useUiStore.getState().compact).toBe(false);

      act(() => useUiStore.getState().toggleCompact());
      expect(useUiStore.getState().compact).toBe(true);
    });
  });
});

describe('Source checks', () => {
  it('the factory uses createStore from zustand/vanilla, the hook uses useStore', () => {
    const store = readFileSync(resolve(process.cwd(), 'src/store/checklist-store.ts'), 'utf8');
    const context = readFileSync(resolve(process.cwd(), 'src/store/checklist-context.tsx'), 'utf8');

    expect(store).toMatch(/import\s*\{\s*createStore\s*\}\s*from\s*['"]zustand\/vanilla['"]/);
    expect(store).not.toMatch(/\bcreate</);
    expect(context).toMatch(/useStore\(/);
  });
});
