export interface Note {
  id: string;
  title: string;
}

export interface NotesApi {
  searchNotes(query: string, signal: AbortSignal): Promise<Note[]>;
  deleteNote(id: string): Promise<void>;
}

export const SEED_NOTES: Note[] = [
  { id: 'n1', title: 'React patterns' },
  { id: 'n2', title: 'Redux listeners' },
  { id: 'n3', title: 'Groceries' },
  { id: 'n4', title: 'Trip to Riga' },
];

// A fake backend for the browser preview. Search answers after 500 ms and honours the abort signal.
export function createFakeNotesApi(latencyMs = 500): NotesApi {
  const wait = (signal?: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, latencyMs);
      signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('The operation was aborted.', 'AbortError'));
      });
    });

  return {
    async searchNotes(query, signal) {
      await wait(signal);
      const needle = query.toLowerCase();
      return SEED_NOTES.filter((note) => note.title.toLowerCase().includes(needle));
    },
    async deleteNote() {
      await wait();
    },
  };
}
