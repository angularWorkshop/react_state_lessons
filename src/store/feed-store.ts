import type { FeedState } from '../feed/types';
import { initialFeed } from './initial-feed';

type Listener = () => void;

// The mini store from T07: getState, setState, subscribe.
let state: FeedState = initialFeed;
const listeners = new Set<Listener>();

export const feedStore = {
  getState: (): FeedState => state,
  setState: (next: FeedState): void => {
    if (next === state) {
      return;
    }
    state = next;
    [...listeners].forEach((listener) => listener());
  },
  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

// Actions replace only the entity they touch; every other object keeps its reference.
export function renameUser(userId: string, name: string): void {
  const current = feedStore.getState();
  const user = current.users.byId[userId];
  if (!user || user.name === name) {
    return;
  }
  feedStore.setState({
    ...current,
    users: { ...current.users, byId: { ...current.users.byId, [userId]: { ...user, name } } },
  });
}

export function likePost(postId: string): void {
  const current = feedStore.getState();
  const post = current.posts.byId[postId];
  if (!post) {
    return;
  }
  feedStore.setState({
    ...current,
    posts: { ...current.posts, byId: { ...current.posts.byId, [postId]: { ...post, likes: post.likes + 1 } } },
  });
}

export function resetFeed(): void {
  feedStore.setState(initialFeed);
}
