import type { ApiPost } from './types';

const ann = { id: 'u1', name: 'Ann' };
const boris = { id: 'u2', name: 'Boris' };
const chen = { id: 'u3', name: 'Chen' };

export const firstPage: ApiPost[] = [
  {
    id: 'p1',
    title: 'Normalize your state',
    author: ann,
    comments: [
      { id: 'c1', text: 'Finally!', author: boris },
      { id: 'c2', text: 'Thanks', author: ann },
    ],
  },
  { id: 'p2', title: 'Selectors 101', author: boris, comments: [] },
  {
    id: 'p3',
    title: 'Context pitfalls',
    author: ann,
    comments: [{ id: 'c3', text: 'Nice one', author: chen }],
  },
];

// The second page overlaps with the first one (p3 again) and brings a fresher name for Chen.
export const secondPage: ApiPost[] = [
  {
    id: 'p3',
    title: 'Context pitfalls',
    author: ann,
    comments: [{ id: 'c3', text: 'Nice one', author: { id: 'u3', name: 'Chen Li' } }],
  },
  {
    id: 'p4',
    title: 'Entity tables',
    author: { id: 'u3', name: 'Chen Li' },
    comments: [{ id: 'c4', text: 'Waiting for part two', author: ann }],
  },
  { id: 'p5', title: 'Why ids', author: boris },
];
