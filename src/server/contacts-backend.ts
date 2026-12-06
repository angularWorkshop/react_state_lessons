import { createMockServer } from './mock-server';

export const API_URL = 'https://api.contacts.test/';

export interface Contact {
  id: number;
  name: string;
  email: string;
  /** Bumped by the server on every save. */
  revision: number;
}

export type ContactInput = Pick<Contact, 'name' | 'email'>;

const initialContacts = (): Contact[] => [
  { id: 1, name: 'Alice Martin', email: 'alice@example.com', revision: 1 },
  { id: 2, name: 'Bob Stone', email: 'bob@example.com', revision: 1 },
];

// The server normalizes input, so its answer can differ from what the user typed.
function normalize(input: ContactInput): ContactInput | null {
  const email = input.email.trim().toLowerCase();
  if (!email.includes('@')) return null;
  return { name: input.name.trim(), email };
}

export function createContactsBackend() {
  const contacts = initialContacts();
  let nextId = 3;

  const server = createMockServer(API_URL, {
    'GET /contacts': () => ({ body: contacts.map((contact) => ({ ...contact })) }),
    'GET /contacts/:id': ({ params }) => {
      const contact = contacts.find((item) => item.id === Number(params.id));
      return contact ? { body: { ...contact } } : { status: 404, body: { message: 'Not found' } };
    },
    'PUT /contacts/:id': ({ params, body }) => {
      const contact = contacts.find((item) => item.id === Number(params.id));
      if (!contact) return { status: 404, body: { message: 'Not found' } };
      const clean = normalize(body as ContactInput);
      if (!clean) return { status: 422, body: { message: 'Invalid email' } };
      Object.assign(contact, clean, { revision: contact.revision + 1 });
      return { body: { ...contact } };
    },
    'POST /contacts': ({ body }) => {
      const clean = normalize(body as ContactInput);
      if (!clean) return { status: 422, body: { message: 'Invalid email' } };
      const contact = { id: nextId++, ...clean, revision: 1 };
      contacts.push(contact);
      return { status: 201, body: { ...contact } };
    },
  });

  return {
    ...server,
    reset(): void {
      server.reset();
      contacts.splice(0, contacts.length, ...initialContacts());
      nextId = 3;
    },
  };
}

/** Dev preview only: answer API requests in the browser without a real backend. */
export function installDemoBackend(): void {
  const backend = createContactsBackend();
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    return url.startsWith(API_URL) ? backend.fetch(input, init) : realFetch(input, init);
  };
}
