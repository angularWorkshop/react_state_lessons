export interface Message {
  id: string;
  text: string;
  likes: number;
  liked: boolean;
  // Only optimistic (not yet confirmed) messages have this flag.
  pending?: boolean;
}

export interface LikeUpdate {
  id: string;
  likes: number;
  liked: boolean;
}

export const INITIAL_MESSAGES: Message[] = [
  { id: 'm1', text: 'Hi! How is the course going?', likes: 2, liked: false },
  { id: 'm2', text: 'Likes on this message always fail', likes: 0, liked: false },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const likes = new Map(INITIAL_MESSAGES.map((message) => [message.id, message.likes]));
let nextId = 3;

// A slow, sometimes failing server. Tests replace these methods with vi.spyOn,
// so always call them through the `chatApi` object.
export const chatApi = {
  async sendMessage(text: string): Promise<Message> {
    await delay(600);
    if (text.toLowerCase().includes('fail')) {
      throw new Error('server is unavailable');
    }
    const id = `m${nextId++}`;
    likes.set(id, 0);
    return { id, text, likes: 0, liked: false };
  },

  async setLike(id: string, liked: boolean): Promise<LikeUpdate> {
    await delay(600);
    if (id === 'm2') {
      throw new Error('likes are disabled');
    }
    const count = (likes.get(id) ?? 0) + (liked ? 1 : -1);
    likes.set(id, count);
    return { id, likes: count, liked };
  },
};
