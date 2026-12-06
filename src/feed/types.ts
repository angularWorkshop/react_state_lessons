// What the server sends: every post carries a full copy of its author and its comments.
export interface ApiUser {
  id: string;
  name: string;
}

export interface ApiComment {
  id: string;
  text: string;
  author: ApiUser;
}

export interface ApiPost {
  id: string;
  title: string;
  author: ApiUser;
  comments?: ApiComment[];
}

// What we keep in state: flat tables that reference each other by id.
export interface User {
  id: string;
  name: string;
}

export interface Post {
  id: string;
  title: string;
  authorId: string;
  commentIds: string[];
}

export interface Comment {
  id: string;
  text: string;
  authorId: string;
  postId: string;
}

export interface Table<T> {
  byId: Record<string, T>;
  allIds: string[];
}

export interface NormalizedFeed {
  users: Table<User>;
  posts: Table<Post>;
  comments: Table<Comment>;
}

export function emptyFeed(): NormalizedFeed {
  return {
    users: { byId: {}, allIds: [] },
    posts: { byId: {}, allIds: [] },
    comments: { byId: {}, allIds: [] },
  };
}
