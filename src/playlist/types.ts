export interface Track {
  id: string;
  title: string;
  duration: number;
}

export interface PlaylistState {
  tracks: Track[];
  currentId: string | null;
  isPlaying: boolean;
  repeat: boolean;
}

// Every action carries exactly the fields it needs. `type` is the discriminant.
export type PlaylistAction =
  | { type: 'added'; track: Track }
  | { type: 'removed'; id: string }
  | { type: 'moved'; id: string; direction: 'up' | 'down' }
  | { type: 'played'; id: string }
  | { type: 'paused' }
  | { type: 'skipped'; direction: 'next' | 'previous' }
  | { type: 'repeatToggled' };
