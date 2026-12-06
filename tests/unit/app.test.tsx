import { act, fireEvent, render, screen } from '@testing-library/react';
import { Profiler } from 'react';

import { RELEASE_STEPS, SAVE_DELAY_MS } from '../../src/api';
import { Checklist } from '../../src/components/checklist';
import { processQueue, type Update } from '../../src/lib/update-queue';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

// Renders the checklist inside a Profiler and returns a function that counts commits.
function renderChecklist(): { commits: () => number } {
  const onRender = vi.fn();
  render(
    <Profiler id="checklist" onRender={onRender}>
      <Checklist />
    </Profiler>,
  );
  return { commits: () => onRender.mock.calls.length };
}

function click(name: string): void {
  fireEvent.click(screen.getByRole('button', { name }));
}

function item(n: number): HTMLElement {
  return screen.getByRole('textbox', { name: `Item ${n}` });
}

async function finishSave(): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
  });
}

describe('Batching — processQueue', () => {
  it('returns base for an empty queue and the last value for plain values', () => {
    const base = { count: 1 };
    expect(processQueue(base, [])).toBe(base);
    expect(processQueue(1, [2, 3])).toBe(3);
  });

  it('runs updater functions in the order they were queued', () => {
    const double = (n: number): number => n * 2;
    const inc = (n: number): number => n + 1;

    expect(processQueue(1, [inc, double])).toBe(4);
    expect(processQueue(1, [double, inc])).toBe(3);
    expect(processQueue(0, [inc, inc, inc])).toBe(3);
  });

  it('a plain value replaces everything queued before it', () => {
    const queue: Update<number>[] = [(n) => n + 1, 10, (n) => n * 2];
    expect(processQueue(1, queue)).toBe(20);
    expect(processQueue(5, [(n: number) => n + 1, 0])).toBe(0);
  });
});

describe('Batching — handlers', () => {
  it('Add item adds an empty row and focuses it', () => {
    renderChecklist();

    click('Add item');

    expect(item(3)).toHaveValue('');
    expect(item(3)).toHaveFocus();

    click('Add item');
    expect(item(4)).toHaveFocus();
  });

  it('Add release steps adds three filled rows in a single commit', () => {
    const { commits } = renderChecklist();
    const before = commits();

    click('Add release steps');

    expect(commits() - before).toBe(1);
    expect([item(3), item(4), item(5)].map((input) => (input as HTMLInputElement).value)).toEqual(RELEASE_STEPS);

    fireEvent.change(item(3), { target: { value: 'Run all tests' } });
    expect(item(4)).toHaveValue(RELEASE_STEPS[1]);
  });

  it('Clear done removes checked rows in a single commit', () => {
    const { commits } = renderChecklist();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Done 1' }));
    const before = commits();

    click('Clear done');

    expect(commits() - before).toBe(1);
    expect(item(1)).toHaveValue('Write changelog');
    expect(screen.queryByRole('textbox', { name: 'Item 2' })).not.toBeInTheDocument();
  });
});

describe('Batching — async save', () => {
  it('shows Saving… and then the number of saved items', async () => {
    renderChecklist();
    fireEvent.change(item(1), { target: { value: 'Bump version to 2.0' } });
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();

    click('Save');
    expect(screen.getByRole('status')).toHaveTextContent('Saving…');
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();

    await finishSave();

    expect(screen.getByRole('status')).toHaveTextContent('Saved 2 items');
    expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });

  it('applies the result of a save in exactly one commit', async () => {
    const { commits } = renderChecklist();
    fireEvent.change(item(2), { target: { value: 'Write the changelog' } });

    click('Save');
    const afterClick = commits();
    await finishSave();

    expect(commits() - afterClick).toBe(1);
  });

  it('keeps edits made while the request was in flight', async () => {
    renderChecklist();
    fireEvent.change(item(1), { target: { value: 'Bump to 2.0' } });

    click('Save');
    click('Add item');
    fireEvent.change(item(3), { target: { value: 'Tag the release' } });
    await finishSave();

    // The server got two items, the third one is still not saved.
    expect(screen.getByRole('status')).toHaveTextContent('Saved 2 items');
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
    expect(item(3)).toHaveValue('Tag the release');
  });

  it('reports a failed save and lets you retry', async () => {
    renderChecklist();
    click('Add item');

    click('Save');
    await finishSave();

    expect(screen.getByRole('status')).toHaveTextContent('Save failed: item 3 is empty');
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();

    fireEvent.change(item(3), { target: { value: 'Publish' } });
    click('Save');
    await finishSave();

    expect(screen.getByRole('status')).toHaveTextContent('Saved 3 items');
    expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();
  });
});
