import { produce, type Draft } from 'immer';

import type { Board, Card } from './types';

function findCard(draft: Draft<Board>, cardId: string): Draft<Card> | undefined {
  for (const column of draft.columns) {
    const card = column.cards.find((current) => current.id === cardId);
    if (card) {
      return card;
    }
  }
  return undefined;
}

// Inside `produce` the draft can be "mutated". Immer records the changes and builds a new
// immutable board, copying only the path to what changed. No changes → the same board.

export function renameCard(board: Board, cardId: string, title: string): Board {
  return produce(board, (draft) => {
    const card = findCard(draft, cardId);
    if (card) {
      card.title = title;
    }
  });
}

export function toggleChecklistItem(board: Board, cardId: string, itemId: string): Board {
  return produce(board, (draft) => {
    const item = findCard(draft, cardId)?.checklist.find((current) => current.id === itemId);
    if (item) {
      item.done = !item.done;
    }
  });
}

export function addLabel(board: Board, cardId: string, label: string): Board {
  return produce(board, (draft) => {
    const card = findCard(draft, cardId);
    if (card && !card.labels.includes(label)) {
      card.labels.push(label);
    }
  });
}

export function moveCard(board: Board, cardId: string, toColumnId: string): Board {
  return produce(board, (draft) => {
    const from = draft.columns.find((column) => column.cards.some((card) => card.id === cardId));
    const to = draft.columns.find((column) => column.id === toColumnId);
    if (!from || !to || from === to) {
      return;
    }
    const index = from.cards.findIndex((card) => card.id === cardId);
    const [card] = from.cards.splice(index, 1);
    to.cards.push(card!);
  });
}
