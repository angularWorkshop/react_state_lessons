// TODO: очередь загрузок, где каждая загрузка — дочерний актор.
// Сейчас дубликаты файлов запускаются повторно, удалённая загрузка продолжает работать в фоне,
// а CLEAR_FINISHED не сделан. События, которые ничего не меняют, не должны создавать новый снимок.
import { assertEvent, assign, setup, type ActorRefFrom } from 'xstate';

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

export const uploadsMachine = setup({
  types: {
    context: {} as { uploads: UploadEntry[] },
    events: {} as UploadsEvent,
  },
  actors: { upload: uploadMachine },
  actions: {
    addUploads: assign({
      uploads: ({ context, event, spawn }) => {
        assertEvent(event, 'ADD');
        return [
          ...context.uploads,
          ...event.files.map((file) => ({
            id: file.id,
            name: file.name,
            ref: spawn('upload', { input: { file } }),
          })),
        ];
      },
    }),
    removeUpload: assign({
      uploads: ({ context, event }) => {
        assertEvent(event, 'REMOVE');
        return context.uploads.filter((entry) => entry.id !== event.id);
      },
    }),
  },
}).createMachine({
  id: 'uploads',
  context: { uploads: [] },
  on: {
    ADD: { actions: 'addUploads' },
    REMOVE: { actions: 'removeUpload' },
    // TODO: CLEAR_FINISHED
  },
});
