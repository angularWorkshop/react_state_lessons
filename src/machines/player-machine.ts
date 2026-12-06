import { assertEvent, assign, setup } from 'xstate';

export type Track = {
  id: string;
  title: string;
};

export type PlayerContext = {
  tracks: Track[];
  index: number;
  volume: number;
  muted: boolean;
  repeat: boolean;
};

export type PlayerEvent =
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'STOP' }
  | { type: 'NEXT' }
  | { type: 'PREV' }
  | { type: 'ENDED' }
  | { type: 'SELECT'; index: number }
  | { type: 'VOLUME'; value: number }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'TOGGLE_REPEAT' };

export type PlayerInput = {
  tracks: Track[];
  volume?: number;
};

const clampVolume = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

export const playerMachine = setup({
  types: {
    context: {} as PlayerContext,
    events: {} as PlayerEvent,
    input: {} as PlayerInput,
  },
  guards: {
    hasTracks: ({ context }) => context.tracks.length > 0,
    hasNext: ({ context }) => context.index < context.tracks.length - 1,
    hasPrev: ({ context }) => context.index > 0,
    repeatOn: ({ context }) => context.repeat,
    isValidIndex: ({ context, event }) => {
      assertEvent(event, 'SELECT');
      return Number.isInteger(event.index) && event.index >= 0 && event.index < context.tracks.length;
    },
    isValidVolume: ({ event }) => {
      assertEvent(event, 'VOLUME');
      return Number.isFinite(event.value);
    },
  },
  actions: {
    goNext: assign({ index: ({ context }) => context.index + 1 }),
    goPrev: assign({ index: ({ context }) => context.index - 1 }),
    goFirst: assign({ index: 0 }),
    selectTrack: assign({
      index: ({ event }) => {
        assertEvent(event, 'SELECT');
        return event.index;
      },
    }),
    setVolume: assign(({ context, event }) => {
      assertEvent(event, 'VOLUME');
      const volume = clampVolume(event.value);
      return { volume, muted: volume > 0 ? false : context.muted };
    }),
    toggleMute: assign({ muted: ({ context }) => !context.muted }),
    toggleRepeat: assign({ repeat: ({ context }) => !context.repeat }),
  },
}).createMachine({
  id: 'player',
  context: ({ input }) => ({
    tracks: input.tracks,
    index: 0,
    volume: clampVolume(input.volume ?? 50),
    muted: false,
    repeat: false,
  }),
  initial: 'stopped',
  // Settings work in every state.
  on: {
    VOLUME: { guard: 'isValidVolume', actions: 'setVolume' },
    TOGGLE_MUTE: { actions: 'toggleMute' },
    TOGGLE_REPEAT: { actions: 'toggleRepeat' },
  },
  states: {
    stopped: {
      on: {
        PLAY: { guard: 'hasTracks', target: 'active' },
        SELECT: { guard: 'isValidIndex', target: 'active', actions: 'selectTrack' },
      },
    },
    active: {
      initial: 'playing',
      // Shared by "playing" and "paused". Without a target the child state stays as it was.
      on: {
        STOP: { target: 'stopped' },
        NEXT: { guard: 'hasNext', actions: 'goNext' },
        PREV: { guard: 'hasPrev', actions: 'goPrev' },
        SELECT: { guard: 'isValidIndex', target: '.playing', actions: 'selectTrack' },
      },
      states: {
        playing: {
          on: {
            PAUSE: { target: 'paused' },
            ENDED: [
              { guard: 'hasNext', actions: 'goNext' },
              { guard: 'repeatOn', actions: 'goFirst' },
              { target: '#player.stopped', actions: 'goFirst' },
            ],
          },
        },
        paused: {
          on: {
            PLAY: { target: 'playing' },
          },
        },
      },
    },
  },
});
