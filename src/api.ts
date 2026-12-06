export interface Item {
  id: number;
  text: string;
  done: boolean;
}

export const INITIAL_ITEMS: Item[] = [
  { id: 1, text: 'Bump version', done: false },
  { id: 2, text: 'Write changelog', done: false },
];

export const RELEASE_STEPS = ['Run tests', 'Build', 'Deploy'];

export const SAVE_DELAY_MS = 500;

// Fake server: answers after SAVE_DELAY_MS, rejects when an item has no text.
export function saveChecklist(items: Item[]): Promise<number> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const emptyIndex = items.findIndex((item) => item.text.trim() === '');
      if (emptyIndex !== -1) {
        reject(new Error(`item ${emptyIndex + 1} is empty`));
        return;
      }
      resolve(items.length);
    }, SAVE_DELAY_MS);
  });
}
