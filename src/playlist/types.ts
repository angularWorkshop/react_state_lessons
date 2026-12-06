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

// TODO: one shape for every action. Nothing stops you from dispatching `{ type: 'moved' }`
// without an id or a direction, and the reducer has to use `!` everywhere.
// Turn this into a union: one member per action type, each with exactly the fields it needs.
export interface PlaylistAction {
  type: 'added' | 'removed' | 'moved' | 'played' | 'paused' | 'skipped' | 'repeatToggled';
  track?: Track;
  id?: string;
  direction?: 'up' | 'down' | 'next' | 'previous';
}
