import type { Board } from './types';

// TODO: the same four updates, written with `produce` from 'immer'.
// Inside the recipe you may "mutate" the draft; Immer takes care of structural sharing.

export function renameCard(board: Board, cardId: string, title: string): Board {
  void cardId;
  void title;
  return board;
}

export function toggleChecklistItem(board: Board, cardId: string, itemId: string): Board {
  void cardId;
  void itemId;
  return board;
}

export function addLabel(board: Board, cardId: string, label: string): Board {
  void cardId;
  void label;
  return board;
}

export function moveCard(board: Board, cardId: string, toColumnId: string): Board {
  void cardId;
  void toColumnId;
  return board;
}
