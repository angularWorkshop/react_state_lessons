export interface User {
  id: string;
  name: string;
}

export interface Post {
  id: string;
  title: string;
  authorId: string;
  commentIds: string[];
  likes: number;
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

export interface FeedState {
  users: Table<User>;
  posts: Table<Post>;
  comments: Table<Comment>;
}
