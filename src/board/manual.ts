import type { Board, Card, Column } from './types';

// Finds the card and its column. Returns null for an unknown id.
function locate(board: Board, cardId: string): { columnIndex: number; cardIndex: number } | null {
  for (let columnIndex = 0; columnIndex < board.columns.length; columnIndex += 1) {
    const cardIndex = board.columns[columnIndex]!.cards.findIndex((card) => card.id === cardId);
    if (cardIndex !== -1) {
      return { columnIndex, cardIndex };
    }
  }
  return null;
}

// Copies the path board → column → card and applies `update` to the card.
// If `update` returns the same card, nothing is copied and the same board comes back.
function updateCard(board: Board, cardId: string, update: (card: Card) => Card): Board {
  const found = locate(board, cardId);
  if (!found) {
    return board;
  }
  const column = board.columns[found.columnIndex]!;
  const card = column.cards[found.cardIndex]!;
  const nextCard = update(card);
  if (nextCard === card) {
    return board;
  }
  const nextColumn: Column = {
    ...column,
    cards: column.cards.map((current, index) => (index === found.cardIndex ? nextCard : current)),
  };
  return {
    ...board,
    columns: board.columns.map((current, index) => (index === found.columnIndex ? nextColumn : current)),
  };
}

export function renameCard(board: Board, cardId: string, title: string): Board {
  return updateCard(board, cardId, (card) => (card.title === title ? card : { ...card, title }));
}

export function toggleChecklistItem(board: Board, cardId: string, itemId: string): Board {
  return updateCard(board, cardId, (card) => {
    if (!card.checklist.some((item) => item.id === itemId)) {
      return card;
    }
    return {
      ...card,
      checklist: card.checklist.map((item) => (item.id === itemId ? { ...item, done: !item.done } : item)),
    };
  });
}

export function addLabel(board: Board, cardId: string, label: string): Board {
  return updateCard(board, cardId, (card) =>
    card.labels.includes(label) ? card : { ...card, labels: [...card.labels, label] },
  );
}

export function moveCard(board: Board, cardId: string, toColumnId: string): Board {
  const found = locate(board, cardId);
  const targetIndex = board.columns.findIndex((column) => column.id === toColumnId);
  if (!found || targetIndex === -1 || targetIndex === found.columnIndex) {
    return board;
  }
  const card = board.columns[found.columnIndex]!.cards[found.cardIndex]!;
  return {
    ...board,
    columns: board.columns.map((column, index) => {
      if (index === found.columnIndex) {
        return { ...column, cards: column.cards.filter((current) => current.id !== cardId) };
      }
      if (index === targetIndex) {
        return { ...column, cards: [...column.cards, card] };
      }
      return column;
    }),
  };
}
