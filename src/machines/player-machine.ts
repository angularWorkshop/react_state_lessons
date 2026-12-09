// TODO: доведи плеер до нормальной машины состояний.
// Сейчас состояния плоские, context никто не меняет, а guards нет совсем.
// Нужны: вложенные playing/paused внутри active, переходы с guards, assign для индекса, громкости,
// mute и repeat. Контракт — в задании, раздел «Правила поведения».
import { setup } from 'xstate';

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

export const playerMachine = setup({
  types: {
    context: {} as PlayerContext,
    events: {} as PlayerEvent,
    input: {} as PlayerInput,
  },
  guards: {
    // TODO
  },
  actions: {
    // TODO
  },
}).createMachine({
  id: 'player',
  context: ({ input }) => ({
    tracks: input.tracks,
    index: 0,
    volume: input.volume ?? 50,
    muted: false,
    repeat: false,
  }),
  initial: 'stopped',
  states: {
    stopped: {
      on: { PLAY: 'playing' },
    },
    playing: {
      on: { PAUSE: 'paused', STOP: 'stopped' },
    },
    paused: {
      on: { PLAY: 'playing', STOP: 'stopped' },
    },
  },
});
