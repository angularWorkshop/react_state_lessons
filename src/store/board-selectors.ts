import type { BoardState, Card, ColumnId } from './board-types';

// A selector factory: returns a NEW array on every call, so components wrap it in useShallow.
export const selectColumnCards =
  (columnId: ColumnId) =>
  (state: Pick<BoardState, 'columns' | 'cards'>): Card[] =>
    state.columns[columnId].cardIds.map((id) => state.cards[id]!);

export function selectCardCount(state: Pick<BoardState, 'cards'>): number {
  return Object.keys(state.cards).length;
}
