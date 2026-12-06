// The app talks to the backend only through `todosApi`. The preview uses the in-memory
// implementation below; tests replace both methods with a backend they control by hand.

export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

export interface ToggleVariables {
  id: number;
  done: boolean;
}

export const todoKeys = {
  all: ['todos'] as const,
  list: () => [...todoKeys.all, 'list'] as const,
};

export const todoMutationKeys = {
  toggle: ['todos', 'toggle'] as const,
};

const server: Todo[] = [
  { id: 1, title: 'Buy milk', done: false },
  { id: 2, title: 'Call the bank', done: false },
  { id: 3, title: 'Book tickets', done: true },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const todosApi = {
  async list(): Promise<Todo[]> {
    await delay(300);
    return server.map((todo) => ({ ...todo }));
  },

  async setDone(id: number, done: boolean): Promise<Todo> {
    await delay(800);
    // Every fourth change fails, so the rollback is visible in the preview.
    if (Math.random() < 0.25) throw new Error('Server error');
    const todo = server.find((item) => item.id === id);
    if (!todo) throw new Error('Not found');
    todo.done = done;
    return { ...todo };
  },
};
