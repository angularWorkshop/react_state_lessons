import type { PlaylistAction, PlaylistState, Track } from './types';

export function createInitialState(tracks: Track[]): PlaylistState {
  return { tracks, currentId: null, isPlaying: false, repeat: false };
}

export function assertNever(value: never): never {
  throw new Error(`Unknown action: ${(value as { type?: unknown }).type}`);
}

function skip(state: PlaylistState, direction: 'next' | 'previous'): PlaylistState {
  const { tracks, currentId, repeat } = state;
  if (tracks.length === 0) {
    return state;
  }
  const index = tracks.findIndex((track) => track.id === currentId);
  if (index === -1) {
    return { ...state, currentId: tracks[0]!.id, isPlaying: true };
  }

  const target = direction === 'next' ? index + 1 : index - 1;
  if (target >= 0 && target < tracks.length) {
    return { ...state, currentId: tracks[target]!.id, isPlaying: true };
  }
  if (repeat) {
    const wrapped = direction === 'next' ? 0 : tracks.length - 1;
    return { ...state, currentId: tracks[wrapped]!.id, isPlaying: true };
  }
  if (direction === 'next') {
    // End of the list: stop on the last track.
    return state.isPlaying ? { ...state, isPlaying: false } : state;
  }
  return state;
}

export function playlistReducer(state: PlaylistState, action: PlaylistAction): PlaylistState {
  switch (action.type) {
    case 'added': {
      if (state.tracks.some((track) => track.id === action.track.id)) {
        return state;
      }
      return { ...state, tracks: [...state.tracks, action.track] };
    }

    case 'removed': {
      const index = state.tracks.findIndex((track) => track.id === action.id);
      if (index === -1) {
        return state;
      }
      const tracks = state.tracks.filter((track) => track.id !== action.id);
      if (state.currentId !== action.id) {
        return { ...state, tracks };
      }
      // The current track is gone: the one that took its place, or the new last one.
      const next = tracks[index] ?? tracks[index - 1] ?? null;
      return { ...state, tracks, currentId: next?.id ?? null, isPlaying: state.isPlaying && next !== null };
    }

    case 'moved': {
      const index = state.tracks.findIndex((track) => track.id === action.id);
      const target = action.direction === 'up' ? index - 1 : index + 1;
      if (index === -1 || target < 0 || target >= state.tracks.length) {
        return state;
      }
      const tracks = [...state.tracks];
      [tracks[index], tracks[target]] = [tracks[target]!, tracks[index]!];
      return { ...state, tracks };
    }

    case 'played': {
      if (!state.tracks.some((track) => track.id === action.id)) {
        return state;
      }
      if (state.currentId === action.id && state.isPlaying) {
        return state;
      }
      return { ...state, currentId: action.id, isPlaying: true };
    }

    case 'paused':
      return state.isPlaying ? { ...state, isPlaying: false } : state;

    case 'skipped':
      return skip(state, action.direction);

    case 'repeatToggled':
      return { ...state, repeat: !state.repeat };

    default:
      // If a new action is added to the union and not handled above,
      // `action` is no longer `never` here and TypeScript fails the build.
      return assertNever(action);
  }
}

export function selectCurrentTrack(state: PlaylistState): Track | null {
  return state.tracks.find((track) => track.id === state.currentId) ?? null;
}

export function selectTotalDuration(state: PlaylistState): number {
  return state.tracks.reduce((sum, track) => sum + track.duration, 0);
}
