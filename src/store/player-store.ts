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

export const usePlayerStore = create<PlayerState>()((set, get) => ({
  tracks: [],
  currentId: null,
  volume: 50,
  muted: false,
  nextId: 1,

  addTrack: (title) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    // get() returns the state as it is right now, including changes made a line ago.
    const { tracks, nextId } = get();
    if (tracks.some((track) => track.title.toLowerCase() === trimmed.toLowerCase())) return;
    set({ tracks: [...tracks, { id: nextId, title: trimmed }], nextId: nextId + 1 });
  },

  addTracks: (titles) => {
    // Every call reads fresh state through get(), so ids never repeat.
    for (const title of titles) get().addTrack(title);
  },

  play: (id) => {
    if (!get().tracks.some((track) => track.id === id)) return;
    set({ currentId: id });
  },

  next: () =>
    set((state) => {
      if (state.tracks.length === 0) return state;
      const index = state.tracks.findIndex((track) => track.id === state.currentId);
      const nextIndex = index === -1 ? 0 : (index + 1) % state.tracks.length;
      return { currentId: state.tracks[nextIndex]!.id };
    }),

  prev: () =>
    set((state) => {
      const count = state.tracks.length;
      if (count === 0) return state;
      const index = state.tracks.findIndex((track) => track.id === state.currentId);
      const prevIndex = index === -1 ? count - 1 : (index - 1 + count) % count;
      return { currentId: state.tracks[prevIndex]!.id };
    }),

  removeTrack: (id) =>
    set((state) => {
      const index = state.tracks.findIndex((track) => track.id === id);
      if (index === -1) return state;
      const tracks = state.tracks.filter((track) => track.id !== id);
      if (state.currentId !== id) return { tracks };
      // The removed track was playing: take the one that moved into its place, or the new last one.
      const replacement = tracks[index] ?? tracks[tracks.length - 1] ?? null;
      return { tracks, currentId: replacement ? replacement.id : null };
    }),

  setVolume: (volume) => {
    const clamped = Math.round(Math.min(100, Math.max(0, volume)));
    // Partial update: tracks, currentId and the actions stay untouched.
    set(clamped > 0 ? { volume: clamped, muted: false } : { volume: clamped });
  },

  toggleMute: () => set((state) => ({ muted: !state.muted })),

  // Merge, not replace: `set(x, true)` would wipe the actions out of the store.
  reset: () => set({ tracks: [], currentId: null, volume: 50, muted: false, nextId: 1 }),
}));
