import type { Board } from './types';

// TODO: implement the four updates by hand, with spread and map/filter.
// Copy only the objects on the path to the change: board → column → card → item.
// Everything else must stay the same object. If nothing changes, return `board` itself.
// Do not use Immer in this file.

export function renameCard(board: Board, cardId: string, title: string): Board {
  // Works, but copies every column and every card on every rename.
  return {
    ...board,
    columns: board.columns.map((column) => ({
      ...column,
      cards: column.cards.map((card) => (card.id === cardId ? { ...card, title } : { ...card })),
    })),
  };
}

export function toggleChecklistItem(board: Board, cardId: string, itemId: string): Board {
  // TODO
  void cardId;
  void itemId;
  return board;
}

export function addLabel(board: Board, cardId: string, label: string): Board {
  // TODO
  void cardId;
  void label;
  return board;
}

export function moveCard(board: Board, cardId: string, toColumnId: string): Board {
  // TODO: remove the card from its column and append it to the target column.
  void cardId;
  void toColumnId;
  return board;
}
