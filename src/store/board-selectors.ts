import type { BoardState, Card, ColumnId } from './board-types';

// TODO: the cards of the column in the order of `cardIds`
export const selectColumnCards =
  (_columnId: ColumnId) =>
  (_state: Pick<BoardState, 'columns' | 'cards'>): Card[] =>
    [];

// TODO: the number of cards on the board
export function selectCardCount(_state: Pick<BoardState, 'cards'>): number {
  return 0;
}
