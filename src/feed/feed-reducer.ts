import { mergeFeed } from './merge-feed';
import { normalizeFeed } from './normalize-feed';
import type { ApiPost, NormalizedFeed } from './types';

export type FeedAction =
  | { type: 'pageLoaded'; posts: ApiPost[] }
  | { type: 'userRenamed'; userId: string; name: string }
  | { type: 'commentAdded'; comment: { id: string; postId: string; authorId: string; text: string } }
  | { type: 'commentRemoved'; commentId: string };

export function feedReducer(state: NormalizedFeed, action: FeedAction): NormalizedFeed {
  switch (action.type) {
    case 'pageLoaded':
      return mergeFeed(state, normalizeFeed(action.posts));

    case 'userRenamed': {
      const user = state.users.byId[action.userId];
      const name = action.name.trim();
      if (!user || !name || user.name === name) {
        return state;
      }
      // One write. Posts and comments only hold the id, so they stay untouched.
      return {
        ...state,
        users: { ...state.users, byId: { ...state.users.byId, [user.id]: { ...user, name } } },
      };
    }

    case 'commentAdded': {
      const { comment } = action;
      const post = state.posts.byId[comment.postId];
      const text = comment.text.trim();
      if (!post || !text || state.comments.byId[comment.id]) {
        return state;
      }
      return {
        ...state,
        comments: {
          byId: { ...state.comments.byId, [comment.id]: { ...comment, text } },
          allIds: [...state.comments.allIds, comment.id],
        },
        posts: {
          ...state.posts,
          byId: { ...state.posts.byId, [post.id]: { ...post, commentIds: [...post.commentIds, comment.id] } },
        },
      };
    }

    case 'commentRemoved': {
      const comment = state.comments.byId[action.commentId];
      if (!comment) {
        return state;
      }
      const { [comment.id]: _removed, ...restComments } = state.comments.byId;
      const post = state.posts.byId[comment.postId];
      return {
        ...state,
        comments: {
          byId: restComments,
          allIds: state.comments.allIds.filter((id) => id !== comment.id),
        },
        posts: post
          ? {
              ...state.posts,
              byId: {
                ...state.posts.byId,
                [post.id]: { ...post, commentIds: post.commentIds.filter((id) => id !== comment.id) },
              },
            }
          : state.posts,
      };
    }

    default: {
      const unknownAction: never = action;
      return unknownAction;
    }
  }
}
