import { assertEvent, assign, setup, stopChild, type ActorRefFrom } from 'xstate';

import type { UploadFile } from '../api/upload-api';
import { uploadMachine } from './upload-machine';

export type UploadEntry = {
  id: string;
  name: string;
  ref: ActorRefFrom<typeof uploadMachine>;
};

export type UploadsEvent =
  | { type: 'ADD'; files: UploadFile[] }
  | { type: 'REMOVE'; id: string }
  | { type: 'CLEAR_FINISHED' };

const isFinished = (entry: UploadEntry) => entry.ref.getSnapshot().status === 'done';

export const uploadsMachine = setup({
  types: {
    context: {} as { uploads: UploadEntry[] },
    events: {} as UploadsEvent,
  },
  actors: { upload: uploadMachine },
  guards: {
    hasNewFiles: ({ context, event }) => {
      assertEvent(event, 'ADD');
      return event.files.some((file) => !context.uploads.some((entry) => entry.id === file.id));
    },
    isKnown: ({ context, event }) => {
      assertEvent(event, 'REMOVE');
      return context.uploads.some((entry) => entry.id === event.id);
    },
    hasFinished: ({ context }) => context.uploads.some(isFinished),
  },
  actions: {
    addUploads: assign({
      uploads: ({ context, event, spawn }) => {
        assertEvent(event, 'ADD');
        const known = new Set(context.uploads.map((entry) => entry.id));
        const added: UploadEntry[] = [];
        for (const file of event.files) {
          if (known.has(file.id)) continue;
          known.add(file.id);
          added.push({
            id: file.id,
            name: file.name,
            ref: spawn('upload', { id: `upload-${file.id}`, input: { file } }),
          });
        }
        return [...context.uploads, ...added];
      },
    }),
    // Removing the entry from context is not enough: the child would keep uploading in the background.
    stopUpload: stopChild(({ context, event }) => {
      assertEvent(event, 'REMOVE');
      return context.uploads.find((entry) => entry.id === event.id)!.ref;
    }),
    removeUpload: assign({
      uploads: ({ context, event }) => {
        assertEvent(event, 'REMOVE');
        return context.uploads.filter((entry) => entry.id !== event.id);
      },
    }),
    clearFinished: assign({
      uploads: ({ context }) => context.uploads.filter((entry) => !isFinished(entry)),
    }),
  },
}).createMachine({
  id: 'uploads',
  context: { uploads: [] },
  on: {
    ADD: { guard: 'hasNewFiles', actions: 'addUploads' },
    REMOVE: { guard: 'isKnown', actions: ['stopUpload', 'removeUpload'] },
    CLEAR_FINISHED: { guard: 'hasFinished', actions: 'clearFinished' },
  },
});
