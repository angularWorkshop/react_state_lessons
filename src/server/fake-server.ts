// An in-memory "backend" with a small delay. Tests use `calls` to see how often the server was hit.

export interface Note {
  id: number;
  text: string;
}

export interface Profile {
  name: string;
  /** All-time counter: deleting a note does not decrease it. */
  notesCreated: number;
}

const INITIAL: Note[] = [
  { id: 1, text: 'Buy milk' },
  { id: 2, text: 'Read RTK Query docs' },
];

let notes: Note[] = [...INITIAL];
let nextId = 3;
let notesCreated = 2;

export const calls = { list: 0, add: 0, remove: 0, profile: 0 };

function delay(ms = 20): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const fakeServer = {
  async list(): Promise<Note[]> {
    calls.list += 1;
    await delay();
    return [...notes];
  },
  async profile(): Promise<Profile> {
    calls.profile += 1;
    await delay();
    return { name: 'Max', notesCreated };
  },
  /** Rejects with "Note already exists" for a duplicate text (case-insensitive). */
  async add(text: string): Promise<Note> {
    calls.add += 1;
    await delay();
    if (notes.some((note) => note.text.toLowerCase() === text.toLowerCase())) {
      throw new Error('Note already exists');
    }
    const note = { id: nextId++, text };
    notes = [...notes, note];
    notesCreated += 1;
    return note;
  },
  async remove(id: number): Promise<void> {
    calls.remove += 1;
    await delay();
    notes = notes.filter((note) => note.id !== id);
  },
  reset(): void {
    notes = [...INITIAL];
    nextId = 3;
    notesCreated = 2;
    calls.list = 0;
    calls.add = 0;
    calls.remove = 0;
    calls.profile = 0;
  },
};
