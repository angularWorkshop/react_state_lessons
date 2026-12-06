import { assign, fromPromise, setup } from 'xstate';

import { uploadToServer, type UploadFile, type UploadResult } from '../api/upload-api';

export const MAX_ATTEMPTS = 3;
export const RETRY_DELAY_MS = 1000;
export const UPLOAD_TIMEOUT_MS = 5000;

export type UploadInput = {
  file: UploadFile;
  attempt: number;
};

export type UploadContext = {
  file: UploadFile;
  attempt: number;
  error: string | null;
  url: string | null;
};

export type UploadEvent = { type: 'CANCEL' } | { type: 'RETRY' };

// The real request. Tests swap it with uploadMachine.provide({ actors: { uploadFile: ... } }).
export const uploadFile = fromPromise<UploadResult, UploadInput>(({ input, signal }) =>
  uploadToServer(input.file, signal),
);

const describeError = (error: unknown) => (error instanceof Error ? error.message : 'Upload failed');

export const uploadMachine = setup({
  types: {
    context: {} as UploadContext,
    events: {} as UploadEvent,
    input: {} as { file: UploadFile },
  },
  actors: { uploadFile },
  delays: {
    retryDelay: RETRY_DELAY_MS,
    uploadTimeout: UPLOAD_TIMEOUT_MS,
  },
  guards: {
    canRetry: ({ context }) => context.attempt < MAX_ATTEMPTS,
  },
  actions: {
    recordTimeout: assign({ error: 'Timed out' }),
    nextAttempt: assign({ attempt: ({ context }) => context.attempt + 1, error: null }),
    resetAttempts: assign({ attempt: 1, error: null }),
  },
}).createMachine({
  id: 'upload',
  context: ({ input }) => ({ file: input.file, attempt: 1, error: null, url: null }),
  initial: 'uploading',
  states: {
    uploading: {
      // Leaving this state for any reason stops the invoked actor and aborts its signal.
      invoke: {
        src: 'uploadFile',
        input: ({ context }) => ({ file: context.file, attempt: context.attempt }),
        onDone: {
          target: 'done',
          actions: assign({ url: ({ event }) => event.output.url }),
        },
        onError: [
          {
            guard: 'canRetry',
            target: 'waiting',
            actions: assign({ error: ({ event }) => describeError(event.error) }),
          },
          {
            target: 'failed',
            actions: assign({ error: ({ event }) => describeError(event.error) }),
          },
        ],
      },
      after: {
        uploadTimeout: [
          { guard: 'canRetry', target: 'waiting', actions: 'recordTimeout' },
          { target: 'failed', actions: 'recordTimeout' },
        ],
      },
      on: {
        CANCEL: { target: 'cancelled' },
      },
    },
    waiting: {
      after: {
        retryDelay: { target: 'uploading', actions: 'nextAttempt' },
      },
      on: {
        CANCEL: { target: 'cancelled' },
      },
    },
    failed: {
      on: {
        RETRY: { target: 'uploading', actions: 'resetAttempts' },
      },
    },
    done: { type: 'final' },
    cancelled: { type: 'final' },
  },
});
