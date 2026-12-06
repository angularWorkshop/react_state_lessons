import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen, within } from '@testing-library/react';

import { App } from '../../src/App';
import { INITIAL_BOARD } from '../../src/board/data';
import * as manual from '../../src/board/manual';
import type { Board } from '../../src/board/types';
import * as withImmer from '../../src/board/with-immer';
import { renderCount, resetRenderCounts } from '../../src/render-tracker';

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

// A fresh, deeply frozen board: any mutation of the input throws a TypeError.
function board(): Board {
  return deepFreeze(structuredClone(INITIAL_BOARD));
}

function cardIds(state: Board, columnId: string): string[] {
  return state.columns.find((column) => column.id === columnId)!.cards.map((card) => card.id);
}

describe.each([
  ['manual', manual],
  ['immer', withImmer],
])('Immutability — %s', (_name, impl) => {
  it('renameCard copies only the path to the card', () => {
    const before = board();
    const after = impl.renameCard(before, 'c2', 'Set up GitHub Actions');
    const [todoBefore, doingBefore, doneBefore] = before.columns;
    const [todoAfter, doingAfter, doneAfter] = after.columns;

    expect(todoAfter!.cards[1]!.title).toBe('Set up GitHub Actions');
    expect(before.columns[0]!.cards[1]!.title).toBe('Set up CI');
    expect(after).not.toBe(before);
    expect(todoAfter).not.toBe(todoBefore);
    expect(todoAfter!.cards[0]).toBe(todoBefore!.cards[0]);
    expect(doingAfter).toBe(doingBefore);
    expect(doneAfter).toBe(doneBefore);
    expect(impl.renameCard(before, 'c2', 'Set up CI')).toBe(before);
  });

  it('toggleChecklistItem changes one item three levels deep', () => {
    const before = board();
    const after = impl.toggleChecklistItem(before, 'c1', 'i2');
    const cardBefore = before.columns[0]!.cards[0]!;
    const cardAfter = after.columns[0]!.cards[0]!;

    expect(cardAfter.checklist.map((item) => item.done)).toEqual([false, true]);
    expect(cardAfter.checklist[0]).toBe(cardBefore.checklist[0]);
    expect(cardAfter.labels).toBe(cardBefore.labels);
    expect(after.columns[0]!.cards[1]).toBe(before.columns[0]!.cards[1]);
    expect(after.columns[1]).toBe(before.columns[1]);
    expect(impl.toggleChecklistItem(before, 'c1', 'nope')).toBe(before);
  });

  it('moveCard touches only the two columns involved', () => {
    const before = board();
    const after = impl.moveCard(before, 'c1', 'done');

    expect(cardIds(after, 'todo')).toEqual(['c2']);
    expect(cardIds(after, 'done')).toEqual(['c1']);
    expect(after.columns[1]).toBe(before.columns[1]);
    expect(after.columns[0]!.cards[0]).toBe(before.columns[0]!.cards[1]);
    expect(cardIds(impl.moveCard(after, 'c3', 'done'), 'done')).toEqual(['c1', 'c3']);
  });

  it('moveCard to the same or an unknown column returns the same board', () => {
    const before = board();

    expect(impl.moveCard(before, 'c1', 'todo')).toBe(before);
    expect(impl.moveCard(before, 'c1', 'archive')).toBe(before);
  });

  it('addLabel adds a label once and unknown cards change nothing', () => {
    const before = board();
    const after = impl.addLabel(before, 'c3', 'urgent');

    expect(after.columns[1]!.cards[0]!.labels).toEqual(['ui', 'urgent']);
    expect(after.columns[0]).toBe(before.columns[0]);
    expect(impl.addLabel(after, 'c3', 'urgent')).toBe(after);

    expect(impl.addLabel(before, 'nope', 'x')).toBe(before);
    expect(impl.renameCard(before, 'nope', 'x')).toBe(before);
    expect(impl.toggleChecklistItem(before, 'nope', 'i1')).toBe(before);
    expect(impl.moveCard(before, 'nope', 'done')).toBe(before);
  });
});

describe('Immutability — UI', () => {
  beforeEach(() => {
    resetRenderCounts();
  });

  it('toggling a checklist item re-renders only its column', () => {
    render(<App />);
    resetRenderCounts();
    const spec = screen.getByRole('article', { name: 'Write spec' });

    fireEvent.click(within(spec).getByRole('checkbox', { name: 'Outline' }));

    expect(within(spec).getByRole('checkbox', { name: 'Outline' })).toBeChecked();
    expect(within(spec).getByText('1/2 done')).toBeInTheDocument();
    expect(renderCount('column:todo')).toBe(1);
    expect(renderCount('column:doing')).toBe(0);
    expect(renderCount('column:done')).toBe(0);
  });

  it('moving a card re-renders only the two columns involved', () => {
    render(<App />);
    resetRenderCounts();

    fireEvent.click(screen.getByRole('button', { name: 'Move Set up CI to Done' }));

    const done = screen.getByRole('region', { name: 'Done' });
    expect(within(done).getByRole('article', { name: 'Set up CI' })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'To do' })).queryByText('Set up CI')).not.toBeInTheDocument();
    expect(renderCount('column:doing')).toBe(0);
    expect(renderCount('column:todo')).toBe(1);
    expect(renderCount('column:done')).toBe(1);
  });
});

describe('Immutability — source checks', () => {
  const read = (file: string): string => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('manual.ts does not use Immer, with-immer.ts uses produce', () => {
    expect(read('src/board/manual.ts')).not.toMatch(/immer/);
    const immerSource = read('src/board/with-immer.ts');
    expect(immerSource).toMatch(/import\s*\{[^}]*\bproduce\b[^}]*\}\s*from\s*['"]immer['"]/);
    expect(immerSource.match(/produce\(/g)?.length ?? 0).toBeGreaterThanOrEqual(1);
  });
});
