import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { issuesApi, type Issue, type IssueChanges } from '../../src/api/issues';
import { IssuesScreen } from '../../src/components/issues-screen';
import { issueSchema } from '../../src/forms/issue-schema';
import { issueKeys } from '../../src/queries/issue-queries';
import { useUiStore } from '../../src/state/ui-store';

const ISSUES: Issue[] = [
  { id: 1, title: 'Login button does nothing', priority: 'high', assignee: 'ann@example.com' },
  { id: 2, title: 'Export drops the last row', priority: 'medium', assignee: null },
  { id: 3, title: 'Tooltips unreadable in dark theme', priority: 'low', assignee: null },
  { id: 4, title: 'Password reset sent twice', priority: 'high', assignee: null },
];

// A backend that answers only when the test says so.
function createBackend() {
  let issues = ISSUES.map((issue) => ({ ...issue }));
  const lists: Array<{ resolve: (value: Issue[]) => void; snapshot: Issue[] }> = [];
  const updates: Array<{ id: number; changes: IssueChanges; resolve: (value: Issue) => void; reject: (error: Error) => void }> =
    [];
  const removals: Array<{ ids: number[]; resolve: () => void; reject: (error: Error) => void }> = [];

  return {
    updates,
    removals,
    list: () =>
      new Promise<Issue[]>((resolveList) => lists.push({ resolve: resolveList, snapshot: issues.map((i) => ({ ...i })) })),
    update: (id: number, changes: IssueChanges) =>
      new Promise<Issue>((resolveUpdate, reject) => updates.push({ id, changes, resolve: resolveUpdate, reject })),
    remove: (ids: number[]) =>
      new Promise<void>((resolveRemove, reject) => removals.push({ ids, resolve: resolveRemove, reject })),
    /** Answers the oldest list request with the data the server had when the request was made. */
    answerList() {
      const item = lists.shift()!;
      item.resolve(item.snapshot);
    },
    answerUpdate() {
      const item = updates.shift()!;
      const saved = { ...issues.find((issue) => issue.id === item.id)!, ...item.changes };
      issues = issues.map((issue) => (issue.id === item.id ? saved : issue));
      item.resolve({ ...saved });
    },
    failUpdate: () => updates.shift()!.reject(new Error('Server error')),
    answerRemove() {
      const item = removals.shift()!;
      issues = issues.filter((issue) => !item.ids.includes(issue.id));
      item.resolve();
    },
    failRemove: () => removals.shift()!.reject(new Error('Server error')),
  };
}

let queryClient: QueryClient;
let backend: ReturnType<typeof createBackend>;

const flush = () => act(() => new Promise((done) => setTimeout(done, 10)));
const ui = () => useUiStore.getState();

beforeEach(() => {
  act(() => useUiStore.setState(useUiStore.getInitialState(), true));
  sessionStorage.clear();
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  backend = createBackend();
  vi.spyOn(issuesApi, 'list').mockImplementation(() => backend.list());
  vi.spyOn(issuesApi, 'update').mockImplementation((id, changes) => backend.update(id, changes));
  vi.spyOn(issuesApi, 'remove').mockImplementation((ids) => backend.remove(ids));
});

afterEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
});

async function setup() {
  render(
    <QueryClientProvider client={queryClient}>
      <IssuesScreen />
    </QueryClientProvider>,
  );
  await flush();
  await act(async () => backend.answerList());
  await flush();
}

const step = async (fn: () => void) => {
  await act(async () => fn());
  await flush();
};

const row = (title: string) => screen.getByText(title).closest('tr')!;
const titles = () =>
  within(screen.getByRole('table', { name: 'Issues' }))
    .getAllByRole('row')
    .slice(1)
    .map((item) => item.querySelectorAll('td')[1]!.textContent);
const editor = (id: number) => within(screen.getByRole('form', { name: `Edit issue ${id}` }));
const queryEditor = () => screen.queryByRole('form');
const type = (id: number, field: string, value: string) =>
  fireEvent.change(editor(id).getByRole('textbox', { name: field }), { target: { value } });

async function open(title: string) {
  fireEvent.click(screen.getByRole('button', { name: `Edit ${title}` }));
  await flush();
}

describe('UI store', () => {
  it('selects without duplicates and does not notify on calls that change nothing', () => {
    act(() => {
      ui().toggleSelected(2);
      ui().selectMany([1, 2, 3]);
      ui().toggleSelected(3);
    });
    expect(ui().selectedIds).toEqual([2, 1]);

    const listener = vi.fn();
    const unsubscribe = useUiStore.subscribe(listener);
    act(() => {
      ui().selectMany([1, 2]);
      ui().deselect([7, 8]);
      ui().discardDraft(5);
    });
    expect(listener).not.toHaveBeenCalled();
    unsubscribe();

    act(() => ui().deselect([1]));
    expect(ui().selectedIds).toEqual([2]);
    act(() => ui().clearSelection());
    expect(ui().selectedIds).toEqual([]);
  });

  it('keeps drafts, forgets deleted issues everywhere and persists only drafts', () => {
    const draft = { title: 'Changed', priority: 'low' as const, assignee: '' };
    act(() => {
      ui().saveDraft(1, draft);
      ui().saveDraft(2, draft);
      ui().selectMany([1, 2, 3]);
      ui().startEditing(2);
    });

    act(() => ui().forgetIssues([3]));
    expect(ui().editingId).toBe(2);
    act(() => ui().forgetIssues([2]));
    expect(ui().selectedIds).toEqual([1]);
    expect(Object.keys(ui().drafts)).toEqual(['1']);
    expect(ui().editingId).toBeNull();

    const stored = JSON.parse(sessionStorage.getItem('issue-drafts') ?? '{}');
    expect(stored.state).toEqual({ drafts: { 1: draft } });
  });
});

describe('Form schema', () => {
  it('normalizes values and reports readable errors', () => {
    expect(issueSchema.parse({ title: '  Fix it  ', priority: 'low', assignee: '' })).toEqual({
      title: 'Fix it',
      priority: 'low',
      assignee: null,
    });
    expect(issueSchema.parse({ title: 'Fix it', priority: 'high', assignee: '  Ann@Example.COM ' }).assignee).toBe(
      'ann@example.com',
    );

    const message = (value: unknown) => {
      const result = issueSchema.safeParse(value);
      return result.success ? null : result.error.issues.map((issue) => issue.message);
    };
    expect(message({ title: '  ab  ', priority: 'low', assignee: '' })).toEqual(['Title must be at least 3 characters']);
    expect(message({ title: 'x'.repeat(81), priority: 'low', assignee: '' })).toEqual([
      'Title must be at most 80 characters',
    ]);
    expect(message({ title: 'Fix it', priority: 'low', assignee: 'nope' })).toEqual(['Enter a valid email']);
    expect(issueSchema.safeParse({ title: 'Fix it', priority: 'urgent', assignee: '' }).success).toBe(false);
  });
});

describe('Issues screen', () => {
  it('selects rows one by one and all at once', async () => {
    await setup();
    expect(screen.getByText('Selected: 0')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete selected' })).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Export drops the last row' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Password reset sent twice' }));
    expect(screen.getByText('Selected: 2')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Select all' })).toBePartiallyChecked();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all' }));
    expect(screen.getByText('Selected: 4')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Select all' })).toBeChecked();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all' }));
    expect(screen.getByText('Selected: 0')).toBeInTheDocument();
  });

  it('opens the editor with the issue values and blocks invalid input', async () => {
    await setup();
    await open('Login button does nothing');
    expect(editor(1).getByRole('textbox', { name: 'Title' })).toHaveValue('Login button does nothing');
    expect(editor(1).getByRole('combobox', { name: 'Priority' })).toHaveValue('high');
    expect(editor(1).getByRole('textbox', { name: 'Assignee' })).toHaveValue('ann@example.com');

    type(1, 'Title', ' x ');
    type(1, 'Assignee', 'not-an-email');
    fireEvent.click(editor(1).getByRole('button', { name: 'Save' }));
    await flush();

    expect(editor(1).getByText('Title must be at least 3 characters')).toBeInTheDocument();
    expect(editor(1).getByText('Enter a valid email')).toBeInTheDocument();
    expect(editor(1).getByRole('textbox', { name: 'Title' })).toHaveAttribute('aria-invalid', 'true');
    expect(issuesApi.update).not.toHaveBeenCalled();
  });

  it('keeps a draft per issue in the store when switching or closing, and drops it on Discard', async () => {
    await setup();
    await open('Login button does nothing');
    type(1, 'Title', 'Login button is dead');

    await open('Export drops the last row');
    expect(editor(2).getByRole('textbox', { name: 'Title' })).toHaveValue('Export drops the last row');
    expect(within(row('Login button does nothing')).getByText(/Draft/)).toBeInTheDocument();

    await open('Login button does nothing');
    expect(editor(1).getByRole('textbox', { name: 'Title' })).toHaveValue('Login button is dead');
    fireEvent.click(editor(1).getByRole('button', { name: 'Close' }));
    await flush();
    expect(queryEditor()).not.toBeInTheDocument();
    expect(ui().drafts[1]).toMatchObject({ title: 'Login button is dead' });

    await open('Login button does nothing');
    fireEvent.click(editor(1).getByRole('button', { name: 'Discard changes' }));
    await flush();
    expect(queryEditor()).not.toBeInTheDocument();
    expect(within(row('Login button does nothing')).queryByText(/Draft/)).not.toBeInTheDocument();
    await open('Login button does nothing');
    expect(editor(1).getByRole('textbox', { name: 'Title' })).toHaveValue('Login button does nothing');
  });

  it('does not keep a draft equal to the server values', async () => {
    await setup();
    await open('Export drops the last row');
    type(2, 'Title', 'Something else');
    expect(ui().drafts[2]).toBeDefined();

    type(2, 'Title', 'Export drops the last row');
    expect(ui().drafts).toEqual({});
    expect(within(row('Export drops the last row')).queryByText(/Draft/)).not.toBeInTheDocument();
  });

  it('shows the change at once, sends parsed values and closes the editor when the server confirms', async () => {
    await setup();
    await open('Login button does nothing');
    type(1, 'Title', '  Login button is dead  ');
    type(1, 'Assignee', '');
    fireEvent.click(editor(1).getByRole('button', { name: 'Save' }));
    await flush();

    expect(issuesApi.update).toHaveBeenCalledWith(1, { title: 'Login button is dead', priority: 'high', assignee: null });
    expect(within(row('Login button is dead')).getByText(/Saving…/)).toBeInTheDocument();
    expect(editor(1).getByRole('button', { name: 'Saving…' })).toBeDisabled();

    await step(() => backend.answerUpdate());
    expect(within(row('Login button is dead')).queryByText(/Saving…/)).not.toBeInTheDocument();
    expect(queryEditor()).not.toBeInTheDocument();
    expect(ui().drafts).toEqual({});
  });

  it('rolls the row back on a failed save and keeps the input as a draft', async () => {
    await setup();
    await open('Login button does nothing');
    type(1, 'Title', 'Login button is dead');
    fireEvent.click(editor(1).getByRole('button', { name: 'Save' }));
    await flush();
    expect(screen.getByText('Login button is dead')).toBeInTheDocument();

    await step(() => backend.failUpdate());
    expect(titles()[0]).toBe('Login button does nothing');
    expect(editor(1).getByRole('alert')).toHaveTextContent('Could not save changes');
    expect(editor(1).getByRole('textbox', { name: 'Title' })).toHaveValue('Login button is dead');
    expect(ui().drafts[1]).toMatchObject({ title: 'Login button is dead' });
  });

  it('cancels a running list refetch so it cannot overwrite the optimistic change', async () => {
    await setup();
    await step(() => void queryClient.invalidateQueries({ queryKey: issueKeys.list() }));

    await open('Export drops the last row');
    type(2, 'Title', 'Export loses a row');
    fireEvent.click(editor(2).getByRole('button', { name: 'Save' }));
    await flush();

    // The refetch started before the save: its answer still has the old title.
    await step(() => backend.answerList());
    expect(titles()[1]).toBe('Export loses a row');
    await step(() => backend.answerUpdate());
    expect(titles()[1]).toBe('Export loses a row');
  });

  it('closes the editor after a save only if the user is still on that issue', async () => {
    await setup();
    await open('Login button does nothing');
    type(1, 'Title', 'Login button is dead');
    fireEvent.click(editor(1).getByRole('button', { name: 'Save' }));
    await flush();

    await open('Tooltips unreadable in dark theme');
    await step(() => backend.answerUpdate());
    expect(editor(3).getByRole('textbox', { name: 'Title' })).toHaveValue('Tooltips unreadable in dark theme');
    expect(ui().editingId).toBe(3);
    expect(ui().drafts[1]).toBeUndefined();
  });

  it('deletes selected rows optimistically and forgets them in client state after success', async () => {
    await setup();
    await open('Export drops the last row');
    type(2, 'Title', 'Export loses a row');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Export drops the last row' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Password reset sent twice' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete selected' }));
    await flush();

    expect(issuesApi.remove).toHaveBeenCalledWith([2, 4]);
    expect(titles()).toEqual(['Login button does nothing', 'Tooltips unreadable in dark theme']);
    expect(screen.getByText('Selected: 0')).toBeInTheDocument();
    expect(queryEditor()).not.toBeInTheDocument();

    await step(() => backend.answerRemove());
    expect(ui().selectedIds).toEqual([]);
    expect(ui().drafts).toEqual({});
    expect(ui().editingId).toBeNull();
  });

  it('brings deleted rows back in place, still selected, when the delete fails', async () => {
    await setup();
    await open('Export drops the last row');
    type(2, 'Title', 'Export loses a row');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Export drops the last row' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Password reset sent twice' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete selected' }));
    await flush();
    expect(titles()).toHaveLength(2);

    await step(() => backend.failRemove());
    expect(titles()).toEqual(ISSUES.map((issue) => issue.title));
    expect(screen.getByText('Selected: 2')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Could not delete 2 issues');
    expect(editor(2).getByRole('textbox', { name: 'Title' })).toHaveValue('Export loses a row');
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), 'src', file), 'utf8');

  it('uses the intended tool for every kind of state', () => {
    const store = read('state/ui-store.ts');
    expect(store).toMatch(/\bpersist\(/);
    expect(store).toMatch(/partialize/);
    expect(store).toMatch(/useShallow/);
    expect(store).not.toMatch(/issuesApi|useQuery/);

    expect(read('components/issue-editor.tsx')).toMatch(/zodResolver\(\s*issueSchema\s*\)/);

    const mutations = read('queries/issue-mutations.ts');
    expect(mutations).toMatch(/cancelQueries/);
    expect(mutations).toMatch(/mutationKey:\s*issueMutationKeys\.update/);
  });
});
