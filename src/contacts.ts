export interface Contact {
  id: string;
  name: string;
  nickname: string;
}

export const INITIAL_CONTACTS: Contact[] = [
  { id: 'alice', name: 'Alice', nickname: 'ali' },
  { id: 'bob', name: 'Bob', nickname: 'bobby' },
  { id: 'carol', name: 'Carol', nickname: 'cc' },
];
