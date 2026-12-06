export type ColumnId = 'todo' | 'doing' | 'done';

export interface Card {
  id: string;
  title: string;
}

export interface Column {
  id: ColumnId;
  title: string;
  cardIds: string[];
}

export interface BoardData {
  columns: Record<ColumnId, Column>;
  cards: Record<string, Card>;
  nextId: number;
}

export interface BoardState extends BoardData {
  addCard: (columnId: ColumnId, title: string) => void;
  renameCard: (cardId: string, title: string) => void;
  /** `toIndex` is the position in the target column after the move; out-of-range values are clamped. */
  moveCard: (cardId: string, toColumnId: ColumnId, toIndex?: number) => void;
  removeCard: (cardId: string) => void;
  clearColumn: (columnId: ColumnId) => void;
}

export const COLUMN_IDS: ColumnId[] = ['todo', 'doing', 'done'];

export function initialBoard(): BoardData {
  return {
    columns: {
      todo: { id: 'todo', title: 'To do', cardIds: [] },
      doing: { id: 'doing', title: 'In progress', cardIds: [] },
      done: { id: 'done', title: 'Done', cardIds: [] },
    },
    cards: {},
    nextId: 1,
  };
}
