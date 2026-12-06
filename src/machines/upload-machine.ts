// TODO: одна загрузка — один актор.
// Сейчас машина умеет только «загрузилось» или «упало». Нужны: повтор после ошибки через паузу,
// таймаут запроса, отмена, ручной повтор из failed. Таймеры — только через after, без setTimeout.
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
export const uploadFile = fromPromise<UploadResult, UploadInput>(({ input }) =>
  uploadToServer(input.file, new AbortController().signal),
);

export const uploadMachine = setup({
  types: {
    context: {} as UploadContext,
    events: {} as UploadEvent,
    input: {} as { file: UploadFile },
  },
  actors: { uploadFile },
}).createMachine({
  id: 'upload',
  context: ({ input }) => ({ file: input.file, attempt: 1, error: null, url: null }),
  initial: 'uploading',
  states: {
    uploading: {
      invoke: {
        src: 'uploadFile',
        input: ({ context }) => ({ file: context.file, attempt: context.attempt }),
        onDone: {
          target: 'done',
          actions: assign({ url: ({ event }) => event.output.url }),
        },
        onError: {
          target: 'failed',
          actions: assign({ error: ({ event }) => String(event.error) }),
        },
      },
    },
    failed: {},
    done: { type: 'final' },
  },
});
