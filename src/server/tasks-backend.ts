import { createMockServer } from './mock-server';

export const API_URL = 'https://api.tasks.test/';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

const initialTasks = (): Task[] => [
  { id: 1, title: 'Write the spec', done: false },
  { id: 2, title: 'Review the PR', done: false },
  { id: 3, title: 'Deploy to staging', done: true },
];

export function createTasksBackend() {
  const tasks = initialTasks();
  let nextId = 4;

  const server = createMockServer(API_URL, {
    'GET /tasks': () => ({ body: tasks.map((task) => ({ ...task })) }),
    'GET /tasks/:id': ({ params }) => {
      const task = tasks.find((item) => item.id === Number(params.id));
      return task ? { body: { ...task } } : { status: 404, body: { message: 'Not found' } };
    },
    'POST /tasks': ({ body }) => {
      const task = { id: nextId++, title: (body as { title: string }).title, done: false };
      tasks.push(task);
      return { status: 201, body: task };
    },
    'PATCH /tasks/:id': ({ params, body }) => {
      const task = tasks.find((item) => item.id === Number(params.id));
      if (!task) return { status: 404, body: { message: 'Not found' } };
      Object.assign(task, body as Partial<Task>);
      return { body: { ...task } };
    },
    'DELETE /tasks/:id': ({ params }) => {
      const index = tasks.findIndex((item) => item.id === Number(params.id));
      if (index !== -1) tasks.splice(index, 1);
      return { status: 204 };
    },
  });

  return {
    ...server,
    reset(): void {
      server.reset();
      tasks.splice(0, tasks.length, ...initialTasks());
      nextId = 4;
    },
  };
}

/** Dev preview only: answer API requests in the browser without a real backend. */
export function installDemoBackend(): void {
  const backend = createTasksBackend();
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    return url.startsWith(API_URL) ? backend.fetch(input, init) : realFetch(input, init);
  };
}
