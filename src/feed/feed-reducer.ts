import type { ApiPost, NormalizedFeed } from './types';

export type FeedAction =
  | { type: 'pageLoaded'; posts: ApiPost[] }
  | { type: 'userRenamed'; userId: string; name: string }
  | { type: 'commentAdded'; comment: { id: string; postId: string; authorId: string; text: string } }
  | { type: 'commentRemoved'; commentId: string };

// TODO: implement every action immutably. When an action changes nothing, return the same `state`.
export function feedReducer(state: NormalizedFeed, action: FeedAction): NormalizedFeed {
  switch (action.type) {
    case 'pageLoaded':
      // TODO: normalize action.posts and merge them (normalizeFeed + mergeFeed)
      return state;

    case 'userRenamed':
      // TODO: trim the name; ignore unknown users, empty names and the same name.
      // Only users.byId changes: posts and comments keep their tables.
      return state;

    case 'commentAdded':
      // TODO: add to comments.byId, comments.allIds and the post's commentIds.
      // Ignore unknown posts, empty text and an id that already exists.
      return state;

    case 'commentRemoved':
      // TODO: remove from comments.byId, comments.allIds and the post's commentIds.
      return state;

    default: {
      const unknownAction: never = action;
      return unknownAction;
    }
  }
}
