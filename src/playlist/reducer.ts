import type { PlaylistAction, PlaylistState, Track } from './types';

export function createInitialState(tracks: Track[]): PlaylistState {
  return { tracks, currentId: null, isPlaying: false, repeat: false };
}

// TODO: an exhaustive check. It should only accept `never` and throw `Unknown action: <type>`.
export function assertNever(value: unknown): never {
  throw new Error(`Unknown action: ${String(value)}`);
}

// TODO: finish the reducer. The rules for every action are in the task, under "Behaviour rules".
// When an action changes nothing, return the same `state` object.
export function playlistReducer(state: PlaylistState, action: PlaylistAction): PlaylistState {
  switch (action.type) {
    case 'added':
      return { ...state, tracks: [...state.tracks, action.track!] };

    case 'removed':
      return { ...state, tracks: state.tracks.filter((track) => track.id !== action.id!) };

    case 'played':
      return { ...state, currentId: action.id!, isPlaying: true };

    case 'paused':
      return { ...state, isPlaying: false };

    case 'repeatToggled':
      return { ...state, repeat: !state.repeat };

    default:
      return state;
  }
}

export function selectCurrentTrack(state: PlaylistState): Track | null {
  // TODO
  void state;
  return null;
}

export function selectTotalDuration(state: PlaylistState): number {
  // TODO
  void state;
  return 0;
}
