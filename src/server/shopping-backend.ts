import { createMockServer } from './mock-server';

export const API_URL = 'https://api.shopping.test/';

export interface Item {
  id: number;
  name: string;
  checked: boolean;
}

const initialLists = (): Record<string, Item[]> => ({
  home: [
    { id: 1, name: 'Milk', checked: false },
    { id: 2, name: 'Bread', checked: false },
    { id: 3, name: 'Coffee', checked: true },
  ],
  office: [
    { id: 1, name: 'Paper', checked: false },
    { id: 2, name: 'Markers', checked: false },
  ],
});

export function createShoppingBackend() {
  let lists = initialLists();
  const find = (listId: string, id: string) => lists[listId]?.find((item) => item.id === Number(id));

  const server = createMockServer(API_URL, {
    'GET /lists/:listId/items': ({ params }) =>
      lists[params.listId!] ? { body: lists[params.listId!]!.map((item) => ({ ...item })) } : { status: 404 },
    'PATCH /lists/:listId/items/:id': ({ params, body }) => {
      const item = find(params.listId!, params.id!);
      if (!item) return { status: 404 };
      Object.assign(item, body as Partial<Item>);
      return { body: { ...item } };
    },
    'DELETE /lists/:listId/items/:id': ({ params }) => {
      const list = lists[params.listId!];
      if (!list) return { status: 404 };
      lists[params.listId!] = list.filter((item) => item.id !== Number(params.id));
      return { status: 204 };
    },
  });

  return {
    ...server,
    reset(): void {
      server.reset();
      lists = initialLists();
    },
  };
}

/** Dev preview only: answer API requests in the browser without a real backend. */
export function installDemoBackend(): void {
  const backend = createShoppingBackend();
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    return url.startsWith(API_URL) ? backend.fetch(input, init) : realFetch(input, init);
  };
}
