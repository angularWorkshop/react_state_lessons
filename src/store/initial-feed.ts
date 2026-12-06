import type { FeedState } from '../feed/types';

// Already normalized (see the previous lesson). Dana has no posts on purpose.
export const initialFeed: FeedState = {
  users: {
    byId: {
      u1: { id: 'u1', name: 'Ann' },
      u2: { id: 'u2', name: 'Boris' },
      u3: { id: 'u3', name: 'Chen' },
      u4: { id: 'u4', name: 'Dana' },
    },
    allIds: ['u1', 'u3', 'u2', 'u4'],
  },
  posts: {
    byId: {
      p1: { id: 'p1', title: 'Normalize your state', authorId: 'u1', commentIds: ['c1', 'c2'], likes: 3 },
      p2: { id: 'p2', title: 'Selectors 101', authorId: 'u2', commentIds: [], likes: 0 },
      p3: { id: 'p3', title: 'Context pitfalls', authorId: 'u1', commentIds: ['c3'], likes: 1 },
      p4: { id: 'p4', title: 'Entity tables', authorId: 'u3', commentIds: [], likes: 5 },
    },
    allIds: ['p1', 'p2', 'p3', 'p4'],
  },
  comments: {
    byId: {
      c1: { id: 'c1', text: 'Finally!', authorId: 'u2', postId: 'p1' },
      c2: { id: 'c2', text: 'Thanks', authorId: 'u1', postId: 'p1' },
      c3: { id: 'c3', text: 'Nice one', authorId: 'u3', postId: 'p3' },
    },
    allIds: ['c1', 'c2', 'c3'],
  },
};
