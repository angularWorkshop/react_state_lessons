import { create } from 'zustand';

export interface Track {
  id: number;
  title: string;
}

export interface PlayerState {
  tracks: Track[];
  currentId: number | null;
  volume: number;
  muted: boolean;
  nextId: number;
  addTrack: (title: string) => void;
  addTracks: (titles: string[]) => void;
  play: (id: number) => void;
  next: () => void;
  prev: () => void;
  removeTrack: (id: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  reset: () => void;
}

// TODO: implement the player store.
// - `set(partial)` merges the object into the state, `set((state) => partial)` computes it from the current state.
// - `get()` returns the current state inside an action (use it when one action calls another).
// - An action that has nothing to change must not notify subscribers: return early or return `state` itself.
export const usePlayerStore = create<PlayerState>()((_set, _get) => ({
  tracks: [],
  currentId: null,
  volume: 50,
  muted: false,
  nextId: 1,

  addTrack: (_title) => {
    // TODO: trim; ignore empty titles and titles that already exist (case-insensitive);
    // append { id: nextId, title } and increase nextId. Do not start playback.
  },

  addTracks: (_titles) => {
    // TODO: add every title through addTrack, so the same rules and fresh ids apply
  },

  play: (_id) => {
    // TODO: make the track current; ignore unknown ids
  },

  next: () => {
    // TODO: empty playlist → nothing; nothing playing → first track; after the last one → first one
  },

  prev: () => {
    // TODO: empty playlist → nothing; nothing playing → last track; before the first one → last one
  },

  removeTrack: (_id) => {
    // TODO: remove the track; ignore unknown ids.
    // If it was playing: the track that moved into its place becomes current,
    // otherwise the new last track, otherwise null.
  },

  setVolume: (_volume) => {
    // TODO: clamp to 0..100 and round; a value above 0 also unmutes
  },

  toggleMute: () => {
    // TODO: flip `muted`, keep `volume`
  },

  reset: () => {
    // TODO: back to the initial data. The actions must keep working afterwards.
  },
}));
