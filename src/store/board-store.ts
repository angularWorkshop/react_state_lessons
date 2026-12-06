import { create } from 'zustand';

import { initialBoard, type BoardState } from './board-types';

// TODO: connect Redux DevTools and Immer.
// - wrap the store creator in both middlewares (devtools from 'zustand/middleware',
//   immer from 'zustand/middleware/immer'); the devtools instance is named 'Kanban board'
// - the order matters: think about which `set` each middleware hands to the next one
// - every action that changes the board makes exactly ONE `set` with the name 'board/<actionName>'
// - an action that has nothing to change does not call `set` at all
// - with immer, write the updates as mutations of the draft instead of the spreads below
export const useBoardStore = create<BoardState>()((set, get) => ({
  ...initialBoard(),

  addCard: (columnId, title) => {
    const trimmed = title.trim();
    if (!trimmed || !(columnId in get().columns)) return;
    set((state) => {
      const id = `card-${state.nextId}`;
      return {
        nextId: state.nextId + 1,
        cards: { ...state.cards, [id]: { id, title: trimmed } },
        columns: {
          ...state.columns,
          [columnId]: { ...state.columns[columnId], cardIds: [...state.columns[columnId].cardIds, id] },
        },
      };
    });
  },

  // TODO: trim; ignore empty titles, unknown cards and the same title
  renameCard: (_cardId, _title) => {},

  // TODO: move the card to `toColumnId` at `toIndex` (the position after the move, clamped; default — the end).
  // Works inside one column too. Unknown card or column, or the same position → nothing.
  moveCard: (_cardId, _toColumnId, _toIndex) => {},

  // TODO: remove the card from its column and from `cards`; unknown card → nothing
  removeCard: (_cardId) => {},

  // TODO: remove all cards of the column (from `cards` too); empty column → nothing
  clearColumn: (_columnId) => {},
}));
