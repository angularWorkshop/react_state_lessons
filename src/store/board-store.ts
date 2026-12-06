import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { initialBoard, type BoardState, type ColumnId } from './board-types';

function findColumn(state: BoardState, cardId: string): ColumnId | undefined {
  return (Object.keys(state.columns) as ColumnId[]).find((id) => state.columns[id].cardIds.includes(cardId));
}

// devtools is the outermost middleware: it sees every set and receives the action name as the 3rd argument.
// immer is the innermost: the store creator gets a `set` that accepts draft-mutating functions.
export const useBoardStore = create<BoardState>()(
  devtools(
    immer((set, get) => ({
      ...initialBoard(),

      addCard: (columnId, title) => {
        const trimmed = title.trim();
        if (!trimmed || !(columnId in get().columns)) return;
        set(
          (draft) => {
            const id = `card-${draft.nextId}`;
            draft.nextId += 1;
            draft.cards[id] = { id, title: trimmed };
            draft.columns[columnId].cardIds.push(id);
          },
          false,
          'board/addCard',
        );
      },

      renameCard: (cardId, title) => {
        const trimmed = title.trim();
        const card = get().cards[cardId];
        if (!trimmed || !card || card.title === trimmed) return;
        set(
          (draft) => {
            draft.cards[cardId]!.title = trimmed;
          },
          false,
          'board/renameCard',
        );
      },

      moveCard: (cardId, toColumnId, toIndex = Number.POSITIVE_INFINITY) => {
        const state = get();
        const fromColumnId = findColumn(state, cardId);
        if (!fromColumnId || !(toColumnId in state.columns)) return;

        const fromIndex = state.columns[fromColumnId].cardIds.indexOf(cardId);
        const targetLength = state.columns[toColumnId].cardIds.length - (fromColumnId === toColumnId ? 1 : 0);
        const index = Math.max(0, Math.min(targetLength, Math.trunc(toIndex)));
        if (fromColumnId === toColumnId && fromIndex === index) return;

        // One set → one entry in devtools, even though two arrays change.
        set(
          (draft) => {
            draft.columns[fromColumnId].cardIds.splice(fromIndex, 1);
            draft.columns[toColumnId].cardIds.splice(index, 0, cardId);
          },
          false,
          'board/moveCard',
        );
      },

      removeCard: (cardId) => {
        const columnId = findColumn(get(), cardId);
        if (!columnId) return;
        set(
          (draft) => {
            const ids = draft.columns[columnId].cardIds;
            ids.splice(ids.indexOf(cardId), 1);
            delete draft.cards[cardId];
          },
          false,
          'board/removeCard',
        );
      },

      clearColumn: (columnId) => {
        if (!get().columns[columnId]?.cardIds.length) return;
        set(
          (draft) => {
            for (const id of draft.columns[columnId].cardIds) delete draft.cards[id];
            draft.columns[columnId].cardIds = [];
          },
          false,
          'board/clearColumn',
        );
      },
    })),
    { name: 'Kanban board' },
  ),
);
